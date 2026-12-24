# out/*.html을 PDF로 바꾸고, 전체본에 책갈피를 넣는다.
import glob, json, os
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
CH = os.environ.get("CHROME", "/usr/bin/google-chrome")
CHECK = """()=>[...document.querySelectorAll('.pg')].flatMap((s,i)=>{const r=s.getBoundingClientRect();const bad=[...s.querySelectorAll('*')].filter(e=>!e.closest('.ix')&&!e.closest('.cover')).filter(e=>{const q=e.getBoundingClientRect();return q.right>r.right-30||q.bottom>r.bottom-15});return bad.length?[(i+1)+' '+bad[0].className+' '+bad[0].textContent.slice(0,20)]:[]})"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CH, args=["--no-sandbox"])
    g = b.new_page()
    for f in sorted(glob.glob("out/*.html")):
        g.goto("file://" + os.path.abspath(f)); g.evaluate("document.fonts.ready"); g.wait_for_timeout(300)
        bad = g.evaluate(CHECK)
        if bad: print(f, bad)
        n = os.path.basename(f)[:-5]
        g.pdf(path=f"../pdf/{n}.pdf", prefer_css_page_size=True, print_background=True)
    b.close()
r = PdfReader("../pdf/all.pdf"); w = PdfWriter(clone_from=r)
titles = json.load(open("out/titles.json"))
nd = r.named_destinations
def pg(name): return r.get_destination_page_number(nd["/"+name] if "/"+name in nd else nd[name])
w.add_outline_item("글자표", pg("kana")); w.add_outline_item("30일 지도", pg("map"))
for a, z, t in ((1,10,"히라가나"),(11,14,"가타카나"),(15,30,"여행 회화")):
    par = w.add_outline_item(f"{t} ({a}~{z}일)", pg(f"d{a}a"))
    for d in range(a, z+1): w.add_outline_item(f"{d}일째 {titles[d-1]}", pg(f"d{d}a"), parent=par)
for n, t in (("n2","N2까지 가는 길"),("voc","단어장"),("ans","정답")): w.add_outline_item(t, pg(n))
w.page_mode = "/UseOutlines"
w.write("../pdf/all.pdf")
print("pages", len(w.pages), "links", sum(len(p.get("/Annots") or []) for p in w.pages))
