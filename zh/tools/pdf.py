from playwright.sync_api import sync_playwright
import json,os
H=os.path.dirname(os.path.abspath(__file__)); O=H+"/../pdf"; os.makedirs(O,exist_ok=True); M=json.load(open("map.json"))
with sync_playwright() as p:
    b=p.chromium.launch(); g=b.new_page(viewport=dict(width=794,height=1123)); g.goto("file://"+H+"/book.html"); g.evaluate("document.fonts.ready"); g.wait_for_timeout(1500)
    print(g.evaluate('''()=>[...document.querySelectorAll(".pg")].map((s,i)=>{const lim=s.getBoundingClientRect(),f=s.querySelector("footer").getBoundingClientRect();let m=0,w=0;s.querySelectorAll("*:not(footer):not(footer *):not(aside):not(aside *)").forEach(x=>{const r=x.getBoundingClientRect();m=Math.max(m,r.bottom-f.top);w=Math.max(w,r.right-lim.right+50)});return [i+1,Math.round(m),Math.round(w)]}).filter(x=>x[1]>0||x[2]>0)'''))
    def out(name,idx,x=None,solo=True):
        g.evaluate('''([idx,x,solo])=>{document.body.classList.toggle("solo",solo);[...document.querySelectorAll(".pg")].forEach((s,i)=>s.style.display=(s.dataset.x?s.dataset.x===x:idx.includes(i))?"":"none")}''',[idx,x,solo])
        g.pdf(path=f"{O}/{name}.pdf",prefer_css_page_size=True,print_background=True)
    out("chinese-full",list(range(M["n"])),None,False)
    for d in range(1,21): out(f"day-{d:02d}",M[f"d{d}"],f"d{d}")
    for w in range(1,5): out(f"test-{w}",M[f"w{w}"],f"w{w}")
    out("chinese-pinyin",M["abc"]+M["prep"]); out("chinese-words",M["words"]); out("chinese-cards",M["cards"])
