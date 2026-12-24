"""out/b/*.html → ../pdf/ch-NNN.pdf, book.pdf, book-words.pdf, ../pdf/pages.json"""
import glob, io, json, os, sys
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import Fit
CH = os.environ.get("CHROME", "/usr/bin/google-chrome")
M = json.load(open("out/b/meta.json")); COL = dict(hi="#c93f26", kt="#00786c", ta="#2b4a9b")
A4 = (595.28, 841.89); MM = 72 / 25.4
OVER = """()=>{const w=document.documentElement.clientWidth;return [...document.querySelectorAll('.tb,.wr1,.qs li')].filter(e=>e.scrollWidth>e.clientWidth+2||e.getBoundingClientRect().right>w+2).map(e=>e.className+':'+e.textContent.slice(0,30))}"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH, args=["--no-sandbox"]); g = b.new_page(viewport=dict(width=687, height=1000))
    def pdf(f, foot=None):
        g.goto("file://" + os.path.abspath(f)); g.evaluate("document.fonts.ready"); g.wait_for_timeout(80)
        o = g.evaluate(OVER)
        if o: print(os.path.basename(f), o[:4])
        k = dict(display_header_footer=True, header_template="<i></i>", footer_template=f'<div style="font:8px Noto Sans CJK KR;width:100%;padding:0 13mm;color:#666;display:flex;justify-content:space-between"><span>{foot}</span><span class="pageNumber"></span></div>') if foot else {}
        return PdfReader(io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True, **k)))
    pages = {}
    for n, nm in ([] if "--full" in sys.argv else M["names"].items()):
        w = PdfWriter(); a = pdf(f"out/b/ch-{int(n):03d}.html", nm); z = pdf(f"out/b/an-{int(n):03d}.html", nm + " 정답")
        w.append(a, import_outline=False); w.append(z, import_outline=False); w.add_metadata({"/Title": nm}); w.compress_identical_objects(); w.write(f"../pdf/ch-{int(n):03d}.pdf"); pages[n] = [len(a.pages), len(z.pages)]
    if pages: json.dump(pages, open("../pdf/pages.json", "w"), separators=(",", ":"))
    w = PdfWriter(clone_from=pdf("out/b/book-words.html", "일본어 교재 단어장")); w.write("../pdf/book-words.pdf")
    r = pdf("out/b/book.html"); nd = r.named_destinations
    pg = lambda k: r.get_destination_page_number(nd.get("/" + k) or nd[k])
    n = len(r.pages); start = {c: pg(f"c{c}") for s in M["steps"] for c in s[1]}; toc, ans = pg("toc"), pg("ans")
    tabs = [("차례", toc, "#c93f26")] + [(str(i + 1), start[s[1][0]], COL[s[2]]) for i, s in enumerate(M["steps"])] + [("정답", ans, "#c93f26")]
    cur = lambda i: max((k for k, t in enumerate(tabs) if t[1] <= i), default=-1)
    H, TOP = 16, 30
    html = "<style>@import url(../../node_modules/@fontsource/jua/index.css);@page{size:A4;margin:0}body{margin:0}div{position:relative;width:210mm;height:296.9mm;break-after:page;overflow:hidden;font-family:Jua}i{position:absolute;right:0;width:8.5mm;height:15mm;line-height:15mm;text-align:center;font-style:normal;font-size:9pt;color:#777;border-radius:1.5mm 0 0 1.5mm}u{position:absolute;bottom:6mm;right:15mm;font-size:9pt;color:#666;text-decoration:none}</style>"
    html += "".join("<div>" + ("" if i == 0 else "".join(f'<i style="top:{TOP+k*H}mm;{"background:"+t[2]+";color:#fff" if k==cur(i) else ""}">{t[0]}</i>' for k, t in enumerate(tabs)) + f"<u>{i+1}</u>") + "</div>" for i in range(n))
    open("out/b/_ov.html", "w").write("<!DOCTYPE html><meta charset=utf-8>" + html)
    g.goto("file://" + os.path.abspath("out/b/_ov.html")); g.evaluate("document.fonts.ready"); g.wait_for_timeout(300)
    ov = PdfReader(io.BytesIO(g.pdf(prefer_css_page_size=True, print_background=True))); b.close()
    assert len(ov.pages) == n, (len(ov.pages), n)
    w = PdfWriter(clone_from=r)
    for i in range(1, n):
        w.pages[i].merge_page(ov.pages[i])
        for k, t in enumerate(tabs):
            y = A4[1] - (TOP + k * H) * MM
            w.add_annotation(i, Link(rect=(A4[0] - 8.5 * MM, y - 15 * MM, A4[0], y), target_page_index=t[1], fit=Fit.fit()))
    w.add_outline_item("배우는 순서", toc)
    for i, s in enumerate(M["steps"]):
        par = w.add_outline_item(f"{i+1}단계 {s[0]}", start[s[1][0]])
        for c in s[1]: w.add_outline_item(M["names"][str(c)], start[c], parent=par)
    w.add_outline_item("정답과 듣기 대본", ans); w.page_mode = "/UseOutlines"; w.compress_identical_objects(); w.write("../pdf/book.pdf"); print("book", n)
