"""전체 과정 PDF(pdf/course-01.pdf ~, french-course.pdf, french-verbs.pdf)를 다시 만듭니다.
course/의 본문이나 sheets.js를 바꾼 뒤 실행하세요. 준비물은 build_pdf.py와 같습니다.
"""
import io, sys
import build_pdf as B
from playwright.sync_api import sync_playwright
from pypdf import PdfWriter

ROOT = B.ROOT
FILES = ["outline"] + [f"part{i}" for i in range(1, 9)] + ["parse", "verbs", "sheets"]


def main():
    code = "\n".join((ROOT / "course" / f"{f}.js").read_text() for f in FILES)
    tmp = ROOT / "tools" / "_course.html"
    bad = []
    with sync_playwright() as p:
        b = p.chromium.launch()
        g = b.new_page(viewport={"width": 794, "height": 1123})
        g.goto(ROOT.joinpath("data.js").as_uri())
        S = g.evaluate("c=>new Function(c+';const C=parseCourse(RAW,OUTLINE),B=buildCourse(C);return {parts:C.map(p=>({n:p.n,t:p.t,lv:p.lv,ch:p.ch.map(c=>({n:c.n,t:c.t,lv:c.lv,color:lvColor(c.lv),L:B.ch[c.n]}))})),verbs:B.verbs,voc:B.voc,path:PATH}')()", code)

        def pdf(pages, name, foot=""):
            body = "".join(f'<div class="pg" id="{x["id"]}">{x["html"]}<span class="no">{foot}</span></div>' for x in pages)
            tmp.write_text(f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>{name}</title>{B.fonts()}<style>{B.CSS}</style></head><body>{body}</body></html>')
            g.goto(tmp.as_uri())
            g.evaluate("document.fonts.ready")
            bad.extend([name, *x] for x in g.evaluate(B.CHECK.replace("r.bottom+1", "r.bottom-32").replace("if(!b.width)", "if(!b.width||e===p.firstElementChild||e.className=='no')")))
            w = PdfWriter(clone_from=io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True)))
            assert len(w.pages) == len(pages), (name, len(w.pages), len(pages))
            w.compress_identical_objects()
            w.write(B.OUT / f"{name}.pdf")

        for part in S["parts"]:
            for c in part["ch"]:
                pdf(c["L"], f"course-{c['n']:02d}", f"{c['n']}장 {c['t']}")
        pdf(S["verbs"], "french-verbs", "동사표")
        pdf(S["voc"], "french-vocabulary", "전체 과정 단어")
        w = PdfWriter(clone_from=B.OUT / "french-vocabulary.pdf")
        w.append(B.OUT / "french-words.pdf")  # 여행 20일 단어
        w.compress_identical_objects()
        w.write(B.OUT / "french-vocabulary.pdf")

        # 전체: 표지, 누르는 목차, 60장 + 추가, 동사표
        J = "font-family:'Jua','Gothic A1',sans-serif;font-weight:400"
        allp = [x for part in S["parts"] for c in part["ch"] for x in c["L"]] + S["verbs"]
        toc, col, h = [], [], 0
        items = []
        for part in S["parts"]:
            items.append((44, f'<div style="{J};font-size:21px;padding-top:14px;color:{part["ch"][0]["color"]}">PART {part["n"]}. {part["t"]} ({part["lv"]})</div>'))
            for c in part["ch"]:
                items.append((29, (c["L"][0]["id"], f'{c["n"]}. {c["t"]}')))
        items.append((44, f'<div style="{J};font-size:21px;padding-top:14px">부록</div>'))
        items.append((29, ("verb-1", "동사표 60개")))
        cols = [[]]
        for ht, it in items:
            if h + ht > 940 or (isinstance(it, str) and h + ht > 880):
                cols.append([]); h = 0
            cols[-1].append(it); h += ht
        npages = -(-len(cols) // 2)
        at = {x["id"]: i + 2 + npages for i, x in enumerate(allp)}
        row = lambda it: it if isinstance(it, str) else f'<a href="#{it[0]}" style="display:flex;justify-content:space-between;gap:10px;color:#14243a;text-decoration:none;border-bottom:1px solid #c3ccd8;font-size:15px;line-height:28px;height:28px;white-space:nowrap;overflow:hidden"><span>{it[1]}</span><span>{at[it[0]]}</span></a>'
        for i in range(npages):
            toc.append({"id": "toc" if i == 0 else f"toc{i}", "html": f"""<div style="width:794px;height:1123px;box-sizing:border-box;padding:0 48px 40px;font-family:'Gothic A1',sans-serif;color:#14243a"><div style="margin:0 -48px 14px;background:#0b62b8;color:#fff;padding:22px 48px 14px"><h1 style="{J};margin:0;font-size:32px">목차</h1><div style="font-size:14px">누르면 그 쪽으로 넘어가요. PDF 보기 프로그램의 책갈피도 쓸 수 있어요.</div></div><div style="display:grid;grid-template-columns:1fr 1fr;gap:0 36px">{"".join("<div>" + "".join(map(row, c)) + "</div>" for c in cols[2 * i:2 * i + 2])}</div></div>"""})
        cover = {"id": "cover", "html": f"""<div style="width:794px;height:1123px;box-sizing:border-box;padding:90px 60px;background:#0b62b8;color:#fff;font-family:'Gothic A1',sans-serif;display:flex;flex-direction:column;justify-content:space-between"><div><div style="font-size:20px;font-weight:700">처음부터 DALF C1까지</div><h1 style="{J};margin:18px 0;font-size:80px;line-height:1.1">프랑스어<br>전체 과정</h1><div style="font-size:20px;line-height:1.7">65장 · 소단원 373개 · 하루 두 개씩</div></div><div style="display:flex;align-items:flex-end;gap:14px;height:460px">{"".join(f'<div style="flex:1;height:{hh}%;background:#fff;color:#0b62b8;{J};font-size:38px;padding:16px;box-sizing:border-box">{l}</div>' for l, hh in [("A1", 20), ("A2", 38), ("B1", 56), ("B2", 78), ("C1", 100)])}</div></div>"""}
        full = [cover, *toc, *allp]
        body = "".join(f'<div class="pg" id="{x["id"]}">{x["html"]}' + (f'<a class="no" href="#toc">{i + 1}쪽 · 목차로</a>' if i > npages else "") + "</div>" for i, x in enumerate(full))
        tmp.write_text(f'<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>프랑스어 전체 과정</title>{B.fonts()}<style>{B.CSS}</style></head><body>{body}</body></html>')
        g.goto(tmp.as_uri(), timeout=120000)
        g.evaluate("document.fonts.ready")
        g.set_default_timeout(0)
        w = PdfWriter(clone_from=io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True)))
        assert len(w.pages) == len(full), (len(w.pages), len(full))
        w.add_outline_item("목차", 1)
        for part in S["parts"]:
            par = w.add_outline_item(f"PART {part['n']}. {part['t']}", at[part["ch"][0]["L"][0]["id"]] - 1, is_open=False)
            for c in part["ch"]:
                cp = w.add_outline_item(f"{c['n']}. {c['t']}", at[c["L"][0]["id"]] - 1, parent=par, is_open=False)
                for x in c["L"][1:]:
                    if not x["id"].endswith("-b"):
                        w.add_outline_item(x["name"], at[x["id"]] - 1, parent=cp)
        w.add_outline_item("동사표", at["verb-1"] - 1)
        w.compress_identical_objects()
        w.write(B.OUT / "french-course.pdf")
        print("전체", len(full), "쪽")
        b.close()
    tmp.unlink()
    for x in bad:
        print("넘침:", x)
    sys.exit(bool(bad))


if __name__ == "__main__":
    main()
