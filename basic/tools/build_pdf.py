"""data.js를 만들고 과목마다 pdf/ 폴더(날짜별, 전체)를 다시 만듭니다.

    pip install playwright pypdf && playwright install chromium
    python basic/tools/build_pdf.py            # 모든 과목
    python basic/tools/build_pdf.py finance    # 한 과목만

인터넷 없이 만들 때는 FONTS에 npm @fontsource 폴더(jua, gothic-a1)를 적습니다.
"""
import io, json, os, pathlib, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
import data

ROOT = pathlib.Path(__file__).resolve().parent.parent
FONTS = os.environ.get("FONTS")
CSS = (ROOT / "sheet.css").read_text() + """@page{size:794px 1123px;margin:0}*{-webkit-print-color-adjust:exact}body{margin:0}.sheet{break-after:page}.sheet:last-child{break-after:auto}
.cover{background:var(--c);color:#fff;padding:90px 70px;justify-content:space-between}.cover h1{font:400 78px/1.15 Jua;margin:36px 0 14px}.cover p{font-size:23px}.cover .s-foot{display:none}
.toc{padding-top:44px}.toc h2{font-size:34px;color:var(--c);padding-bottom:12px}.toc .cols{columns:2;column-gap:34px;font-size:13px;line-height:1.42}.toc h3{font-size:16.5px;color:var(--c);padding:9px 0 3px;break-after:avoid}.toc a{display:flex;gap:7px;color:inherit;text-decoration:none;break-inside:avoid}.toc a b{flex:none;width:44px}.toc a span{flex:1}"""
CHECK = """()=>[...document.querySelectorAll('.sheet')].flatMap((p,i)=>{const r=p.getBoundingClientRect(),f=p.querySelector('.s-foot'),lim=f&&f.offsetHeight?f.getBoundingClientRect().top+3:r.bottom,o=[];
for(const e of p.querySelectorAll('p:not(.s-foot),li,td,h2,h3,span,a')){if(e.closest('.s-foot'))continue;const b=e.getBoundingClientRect();if(b.width&&(b.right>r.right-20||b.bottom>lim))o.push([i,e.textContent.slice(0,30),Math.round(b.right-r.left),Math.round(b.bottom-lim)])}
const m=p.querySelector('.s-memo');if(m&&m.clientHeight<24)o.push([i,'메모 칸이 좁음',m.clientHeight]);return o.slice(0,2)})"""


def fonts():
    if not FONTS:
        return '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Jua&family=Gothic+A1:wght@400;700&display=swap">'
    css = ""
    for name, pkg, ws in [("Jua", "jua", [400]), ("Gothic A1", "gothic-a1", [400, 700])]:
        for w in ws:
            for sub, rng in [("latin", "U+0-2FF,U+2000-206F,U+20A9"), ("korean", "U+3000-303F,U+1100-11FF,U+3130-318F,U+3200-327F,U+AC00-D7AF")]:
                f = pathlib.Path(FONTS) / pkg / "files" / f"{pkg}-{sub}-{w}-normal.woff2"
                css += f"@font-face{{font-family:'{name}';font-weight:{w};src:url({f.resolve().as_uri()});unicode-range:{rng}}}"
    return f"<style>{css}</style>"


def main():
    if not os.environ.get("SKIP"): data.main()
    only, bad = sys.argv[1:], []
    tmp = ROOT / "tools" / f"_print{os.getpid()}.html"
    head = f'<!doctype html><html lang="ko"><head><meta charset="utf-8">{fonts()}<style>{CSS}</style></head><body>'
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get("CHROME"))
        g = b.new_page(viewport={"width": 794, "height": 1123})
        for bk in data.BOOKS:
            if only and bk[0] not in only:
                continue
            out = ROOT / bk[0] / "pdf"
            out.mkdir(exist_ok=True)
            for f in out.glob("*.pdf"):
                f.unlink()
            g.goto("about:blank")
            code = (ROOT / bk[0] / "data.js").read_text() + (ROOT / "sheet.js").read_text()
            B = g.evaluate("c=>new Function(c+';return {b:BOOK,ic:icon(BOOK.id,150),s:BOOK.days.map(d=>sheet(BOOK,d))}')()", code)
            book, S = B["b"], B["s"]

            def render(name, pages, title):
                tmp.write_text(head + "".join(pages) + "</body></html>")
                g.goto(tmp.as_uri())
                g.evaluate("document.fonts.ready.then(()=>1)")
                bad.extend([bk[0], name, *x] for x in g.evaluate(CHECK))
                w = PdfWriter(clone_from=io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True)))
                assert len(w.pages) == len(pages), (bk[0], name, len(w.pages), len(pages))
                w.add_metadata({"/Title": title})
                return w

            for d, pages in zip(book["days"], S):
                w = render(d["d"], pages, f"{book['name']} {d['d']}일차")
                w.compress_identical_objects()
                w.write(out / f"day-{d['d']:03}.pdf")
            # 전체: 표지, 차례, 날짜별 쪽
            blocks = []
            for i, pt in enumerate(book["parts"]):
                ds = [d for d in book["days"] if d["p"] == i]
                blocks.append((len(ds) + 2.2, f"<h3>{i + 1}. {pt['t']}</h3>" + "".join(f'<a href="#d{d["d"]}"><b>{d["d"]}일차</b><span>{d["t"]}{" 외" if len(d["u"]) > 1 else ""}</span></a>' for d in ds)))
            tocs, cur, h = [], "", 0
            for n, x in blocks:
                if h + n > 82:
                    tocs.append(cur); cur, h = "", 0
                cur += x; h += n
            tocs.append(cur)
            c = f'style="--c:{book["color"]}"'
            front = [f'<section class="sheet cover" {c}><div>{B["ic"]}<h1>{book["name"]}<br>학습지</h1><p>{book["sub"]}</p></div><div><p>{len(book["days"])}일 과정</p><p>{book["note"]}</p></div></section>']
            front += [f'<section class="sheet toc" {c}><h2>차례</h2><div class="cols">{t}</div></section>' for t in tocs]
            flat, starts = [], []
            for d, pages in zip(book["days"], S):
                starts.append(len(front) + len(flat))
                flat += [x.replace("<section ", f'<section id="d{d["d"]}" ', 1) if j == 0 else x for j, x in enumerate(pages)]
            flat = [x.replace("<span></span></p></section>", f"<span>{len(front) + i + 1}</span></p></section>") for i, x in enumerate(flat)]
            w = render("all", front + flat, f"{book['name']} 전체 학습지")
            last, node = -1, None
            for d, s in zip(book["days"], starts):
                if d["p"] != last:
                    last = d["p"]
                    node = w.add_outline_item(f"{last + 1}. {book['parts'][last]['t']}", s)
                w.add_outline_item(f"{d['d']}일차 {d['t']}", s, parent=node)
            w.write(out / "all.pdf")
            print(book["name"], len(book["days"]), "일", len(front) + len(flat), "쪽", round((out / "all.pdf").stat().st_size / 1e6, 1), "MB", flush=True)
        b.close()
    tmp.unlink()
    print("넘침:", len(bad))
    for x in bad[:40]:
        print(x)


main()
