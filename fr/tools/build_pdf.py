"""pdf/ 폴더의 PDF를 다시 만듭니다. data.js나 sheets.js를 바꾼 뒤 실행하세요.

    pip install playwright pypdf && playwright install chromium
    python fr/tools/build_pdf.py

인터넷 없이 만들 때는 FONTS에 npm @fontsource 폴더(andika, jua, gothic-a1)를 적습니다.
"""
import io, os, pathlib, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "pdf"
FONTS = os.environ.get("FONTS")
WEB = "https://fonts.googleapis.com/css2?family=Andika:wght@400;700&family=Jua&family=Gothic+A1:wght@400;500;700&display=swap"
CSS = "@page{size:794px 1123px;margin:0}*{-webkit-print-color-adjust:exact}body{margin:0}.pg{width:794px;height:1123px;overflow:hidden;position:relative;break-after:page}.pg:last-child{break-after:auto}.no{position:absolute;right:48px;bottom:12px;font:13px 'Gothic A1',sans-serif;color:#4a586b;text-decoration:none}"


def fonts():
    if not FONTS:
        return f'<link rel="stylesheet" href="{WEB}">'
    css = ""
    for name, pkg, weights in [("Andika", "andika", [400, 700]), ("Jua", "jua", [400]), ("Gothic A1", "gothic-a1", [400, 500, 700])]:
        for w in weights:
            for sub, rng in [("latin", "U+0-2FF,U+2000-20FF"), ("korean", "U+1100-11FF,U+3130-318F,U+AC00-D7AF")]:
                f = pathlib.Path(FONTS) / pkg / "files" / f"{pkg}-{sub}-{w}-normal.woff2"
                if f.exists():
                    css += f"@font-face{{font-family:'{name}';font-weight:{w};src:url({f.resolve().as_uri()});unicode-range:{rng}}}"
    return f"<style>{css}</style>"


CHECK = """()=>[...document.querySelectorAll('.pg')].flatMap((p,i)=>{const r=p.getBoundingClientRect(),o=[];
for(const e of p.querySelectorAll('div,span')){const b=e.getBoundingClientRect();if(!b.width)continue;if(b.right>r.right+1||b.bottom>r.bottom+1)o.push([p.id||i,e.textContent.slice(0,24),Math.round(b.right-r.left),Math.round(b.bottom-r.top)])}return o.slice(0,2)})"""


def main():
    OUT.mkdir(exist_ok=True)
    tmp = ROOT / "tools" / "_print.html"
    bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 794, "height": 1123})
        g.goto(ROOT.joinpath("data.js").as_uri())
        code = (ROOT / "data.js").read_text() + (ROOT / "sheets.js").read_text()
        S = g.evaluate("c=>{const r=new Function(c+';return {S:buildSheets(),D:DAYS}')();return {all:r.S.all,words:r.S.wordList,ans:r.D.map(d=>r.S.dayAns(d.d)),days:r.D.map(d=>[d.d,d.t])}}", code)

        def render(pages, name, number=False, toc=None):
            body = "".join(
                f'<div class="pg" id="{x["id"]}">{x["html"]}' + (f'<a class="no" href="#toc">{i + 1}쪽 · 목차로</a>' if number and x["id"] not in ("cover", "toc") else "") + "</div>"
                for i, x in enumerate(pages))
            tmp.write_text(f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>{name}</title>{fonts()}<style>{CSS}</style></head><body>{body}</body></html>')
            g.goto(tmp.as_uri())
            g.evaluate("document.fonts.ready")
            bad.extend([name, *x] for x in g.evaluate(CHECK))
            w = PdfWriter(clone_from=io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True)))
            assert len(w.pages) == len(pages), (name, len(w.pages), len(pages))
            parent = None
            if number:
                for i, x in enumerate(pages):
                    if x.get("group"):
                        parent = w.add_outline_item(x["group"], i, is_open=False)
                    w.add_outline_item(x["name"], i, parent=parent if x["id"].startswith("d") else None) if not x.get("skip") else None
            w.compress_identical_objects()
            w.write(OUT / f"{name}.pdf")

        pages = S["all"]
        # 목차: 누르면 그 쪽으로 이동
        order = [pages[0], None, *pages[1:]]
        at = {x["id"]: i + 1 for i, x in enumerate(order) if x}
        J = "font-family:'Jua','Gothic A1',sans-serif;font-weight:400"
        line = lambda i, t: f'<a href="#{i}" style="display:flex;justify-content:space-between;color:#14243a;text-decoration:none;border-bottom:1px solid #c3ccd8;padding:9px 0;font-size:17px"><span>{t}</span><span>{at[i]}</span></a>'
        col = lambda t, c, rows: f'<div><h2 style="{J};margin:0 0 4px;font-size:22px;color:{c}">{t}</h2>{"".join(rows)}</div>'
        stages = [("A 인사와 소리", "#0b62b8"), ("B 카페와 식당", "#d6293e"), ("C 이동·숙소·쇼핑", "#0f7f6c"), ("D 대화 이어가기", "#8a4a9e")]
        blocks = [col("시작하기", "#14243a", [line("guide", "공부 방법과 소리표"), line("alpha-1", "알파벳 A~M"), line("alpha-2", "알파벳 N~Z"), line("alpha-3", "기호와 철자")]),
                  col("맨 뒤", "#14243a", [line(f"answer-{i}", f"정답 {i}") for i in range(1, 5)] + [line("pocket", "여행 가방용 한 장")])]
        blocks += [col(t, c, [line(f"d{d}-a", f"{d}일차 {n}") for d, n in S["days"][k * 5:k * 5 + 5]]) for k, (t, c) in enumerate(stages)]
        order[1] = {"id": "toc", "name": "목차", "html": f"""<div style="width:794px;height:1123px;box-sizing:border-box;padding:0 48px 40px;font-family:'Gothic A1',sans-serif;color:#14243a"><div style="margin:0 -48px 30px;background:#0b62b8;color:#fff;padding:26px 48px 18px"><h1 style="{J};margin:0;font-size:34px">목차</h1><div style="font-size:15px;margin-top:4px">PDF에서는 제목을 누르면 그 쪽으로 넘어가요.</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:34px 40px">{"".join(blocks)}</div></div>"""}
        titles = dict(S["days"])
        for x in order:
            if x["id"].endswith("-a") and x["id"][0] == "d":
                d = int(x["id"][1:-2])
                if d % 5 == 1:
                    x["group"] = stages[(d - 1) // 5][0]
                x["name"] = f"{d}일차 {titles[d]}"
            elif x["id"][0] == "d":
                x["skip"] = True
        render(order, "french-full", number=True)
        for i, (d, _) in enumerate(S["days"]):
            render([x for x in pages if x["id"].startswith(f"d{d}-")] + [{"id": "ans", "html": S["ans"][i]}], f"day-{d:02d}")
        render([x for x in pages if x["id"].startswith("alpha")], "french-alphabet")
        render(S["words"], "french-words")
        render([x for x in pages if x["id"] == "pocket"], "french-card")
        b.close()
    tmp.unlink()
    for x in bad:
        print("넘침:", x)
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
