"""전체 단어장 PDF"""
import html,os
from course import build,PARTS
from book_util import CSS
from playwright.sync_api import sync_playwright
S=build(); seen=set(); P=[]; N=66
for i,(t,l,_,_) in enumerate(PARTS,1):
    w=[]
    for c in S:
        if c["pt"]==i:
            for x in c["W"]:
                if (x["z"],x["p"]) not in seen: seen.add((x["z"],x["p"])); w.append((c["n"] or "보충",x))
    for a in range(0,len(w),N):
        q=w[a:a+N]; row=lambda n,x:f'<p><em>{n}</em><b class=z>{x["z"]}</b><i>{x["p"]}</i><span>{html.escape(x["k"])}</span><s>□</s></p>'
        h=33; P.append(f'<section class="pg wpg"><header class=mini><div class=tag>PART {i}</div><div class=ti><h1>단어장: {t} ({len(w)}개)</h1></div></header><div class=wb><div>{"".join(row(*y) for y in q[:h])}</div><div>{"".join(row(*y) for y in q[h:])}</div></div><footer><span>왼쪽 숫자는 배운 장이에요. 세 번 맞히면 체크해요.</span><span>{len(P)+1}</span></footer></section>')
open("words.html","w").write(f'<!DOCTYPE html><html lang=ko><meta charset=utf-8><title>중국어 단어장</title>{CSS}<style>.wb em{{white-space:nowrap}}.wb p{{grid-template-columns:7mm auto 1fr auto 5mm;height:7.5mm}}.wb .z{{font-size:12.5pt}}.wb i{{font-size:9.5pt}}.wb p{{font-size:8.8pt}}</style>{"".join(P)}')
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROME")); g=b.new_page(viewport=dict(width=794,height=1123)); g.goto("file://"+os.path.abspath("words.html")); g.evaluate("document.fonts.ready"); g.wait_for_timeout(1500)
    print(len(seen),len(P),"넘침",g.evaluate('[...document.querySelectorAll(".wb p")].filter(p=>p.scrollWidth>p.clientWidth+1).map(p=>p.textContent)'))
    g.pdf(path="../pdf/words-all.pdf",prefer_css_page_size=True,print_background=True)
