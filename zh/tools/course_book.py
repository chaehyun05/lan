"""PART 1~10 문제집: course.html 을 만들고 PDF와 쪽 그림을 뽑습니다."""
import random,html,json,os,re,subprocess,sys
from course import build,mock,PARTS,HG
from book_util import CSS
R=random.Random(11); e=html.escape; S=build(); M=mock()
N="①②③④⑤⑥"
zs=lambda t:re.sub(r"([\u4e00-\u9fff][\u4e00-\u9fff，。！？、…“”：·]*)",r"<b class=z>\1</b>",re.sub(r"[A-Za-zÀ-ǿ’]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][A-Za-zÀ-ǿ’]*(?: [A-Za-zÀ-ǿ’]*[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ][A-Za-zÀ-ǿ’]*)*",r"<i>\g<0></i>",e(t)))
label=lambda c:f'CH {c["n"]:02d}' if c["n"] else f'보충 {c["id"][1:]}'
def shuf(n):
    q=list(range(n))
    if n<2: return q
    while any(i==v for i,v in enumerate(q)): R.shuffle(q)
    return q
def ex(x): return f'<div class=ex><b class=z>{x["z"]}</b><p><i>{x["p"]}</i>'+(f' <small>{x["h"]}</small>' if "h" in x else "")+f'</p><span>{e(x["k"])}</span></div>'
def cells(z,n=8):
    c=[x for x in z if "\u4e00"<=x<="\u9fff"]; reps=max(1,n//len(c)); o=''
    for r in range(reps): o+=''.join(f'<span class="c{" g" if r<1 else " g2" if r==1 and reps>2 else ""}">{x if r<1 or(r==1 and reps>2) else ""}</span>' for x in c)+('<s></s>' if r<reps-1 else '')
    return o
def chapter(k,c):
    B=[]; add=lambda h,cls="":B.append(f'<div class="bk {cls}">{h}</div>')
    for i,g in enumerate(c["G"]): add(f'<div class=gc><h3>{i+1}. {zs(g["t"])}</h3><p class=ds>{zs(g["d"])}</p>'+''.join(map(ex,g["e"]))+'</div>')
    if "R" in c: add(f'<h2>읽기</h2><div class=rd><b class=z>{c["R"]["z"]}</b><p><i>{c["R"]["p"]}</i></p><p>{e(c["R"]["k"])}</p></div>')
    if "D" in c: add('<h2>대화 <small>A와 B를 바꿔 가며 두 번 읽어요</small></h2><div class=dl>'+''.join(f'<div class="{d["a"]}"><em>{d["a"]}</em><p><b class=z>{d["z"]}</b> <i>{d["p"]}</i><br><span>{e(d["k"])}</span></p></div>' for d in c["D"])+'</div>')
    W=c["W"]; row=lambda w:f'<p><b class=z>{w["z"]}</b><i>{w["p"]}</i><span>{e(w["k"])}</span><s>□</s></p>'
    for a in range(0,len(W),24):
        part=W[a:a+24]; h=-(-len(part)//2)
        add(('<h2>단어 '+str(len(W))+'개 <small>뜻을 가리고 말해 본 뒤 체크해요</small></h2>' if a==0 else '')+'<div class=wt><div>'+''.join(map(row,part[:h]))+'</div><div>'+''.join(map(row,part[h:]))+'</div></div>',"nw" if a==0 else "")
    if c["pt"]<=5:
        w4=[w for w in W if 2<=len(re.findall("[\u4e00-\u9fff]",w["z"]))<=4][:4] or W[:4]
        add('<h2>따라 쓰기 <small>읽으면서 회색 글자를 따라 써요</small></h2>'+''.join(f'<div class=wr><span><i>{w["p"]}</i><br>{e(w["k"])}</span><div>{cells(w["z"])}</div></div>' for w in w4))
    A=[]; n=0
    h='<h2>문제 1 <small>알맞은 답에 동그라미</small></h2>'; a=[]
    for j,(q,*o,why) in enumerate(c["Q"]):
        p=R.sample(range(3),3); h+=f'<div class=q><p>{j+1}. {zs(q)}</p><div>'+''.join(f'<span>{"ㄱㄴㄷ"[t]}. {zs(o[v])}</span>' for t,v in enumerate(p))+'</div></div>'; a.append(f'{j+1} {"ㄱㄴㄷ"[p.index(0)]} ({zs(why)})')
    add(h,"nq"); A.append("<b>문제 1</b> "+" / ".join(a))
    ws=R.sample(W,min(6,len(W))); p=shuf(len(ws))
    add('<h2>문제 2 <small>뜻이 같은 것끼리 줄로 이어요</small></h2><div class=mt>'+''.join(f'<div><b class=z>{ws[i]["z"]}</b><o></o><o></o><span>{e(ws[p[i]]["k"])}</span></div>' for i in range(len(ws)))+'</div>')
    A.append("<b>문제 2</b> "+", ".join(f'<b class=z>{w["z"]}</b> {e(w["k"])}' for w in ws))
    E=[x for g in c["G"] for x in g["e"]]; O=sorted([x for x in E if 4<=len(x["t"])<=9 and not re.search("[，：]",x["z"])],key=lambda x:-len(x["t"]))[:2]
    if O:
        h='<h2>문제 3 <small>순서대로 번호를 써요. 첫 단어는 정해 뒀어요</small></h2>'; a=[]
        for x in O:
            t=[re.sub("[。！？]","",y) for y in x["t"]]; q=[0]+[1+v for v in shuf(len(t)-1)]
            h+=f'<div class=od><span>{e(x["k"])}</span><div>'+''.join(f'<span><b class=z>{t[v]}</b><o>{1 if v==0 else ""}</o></span>' for v in q)+'</div></div>'; a.append(f'<b class=z>{x["z"]}</b>')
        add(h); A.append("<b>문제 3</b> "+" / ".join(a))
    wq=[x for x in E if x not in O][:3]
    if len(wq)<2: wq=E[:3]
    if wq: add('<h2>문제 4 <small>중국어로 말하고, 한자나 병음으로 써요</small></h2>'+''.join(f'<div class=wq><p>{i+1}. {e(x["k"])}</p><u></u></div>' for i,x in enumerate(wq))); A.append("<b>문제 4</b> "+" / ".join(f'<b class=z>{x["z"]}</b>' for x in wq))
    rv=[]
    for back in (1,3,7):
        if k-back>=0:
            p=S[k-back]; es=[x for g in p["G"] for x in g["e"]] or p["W"]; rv.append((label(p),es[(k+back)%len(es)]))
    if rv: add('<h2>누적 복습 <small>앞에서 배운 것을 중국어로 말해 보고 체크해요</small></h2><div class=rv>'+''.join(f'<p>□ {e(x["k"])} <small>{l}</small></p>' for l,x in rv)+'</div>'); A.append("<b>누적 복습</b> "+" / ".join(f'<b class=z>{x["z"]}</b> <i>{x["p"]}</i>' for l,x in rv))
    ans='<div class="bk na"><h2>정답</h2>'+''.join(f'<p class=as>{x}</p>' for x in A)+'</div>'
    return f'<div class=src data-id="{c["id"]}" data-tag="{label(c)}" data-t="{e(c["t"])}" data-g="{e(c["g"])}" data-f="PART {c["pt"]} {PARTS[c["pt"]-1][0]}">{"".join(B)}{ans}</div>'
def mk():
    L="ㄱㄴㄷㄹ"; n=0; B=[]; K=[]; scr=[]
    def opts(o,a):
        p=R.sample(range(len(o)),len(o)); K.append(f'{n} {L[p.index(0)]}'); return '<div class=o4>'+''.join(f'<span>{L[t]}. <b class=z>{o[v]}</b></span>' for t,v in enumerate(p))+'</div>'
    B.append('<div class=bk><p class=note>실제 기출이 아니라 새 형식(70문항)에 맞춰 만든 연습 문제예요. 듣기는 사이트의 ‘HSK’ 메뉴에서 소리로 풀거나, 뒤의 대본을 다른 사람에게 읽어 달라고 하세요.</p><h2>듣기 1부분 (1~14)</h2></div>')
    for x in M["L"]:
        n+=1; B.append(f'<div class="bk q4"><p>{n}. <b class=z>{x["q"][0]["q"]}</b></p>{opts(x["q"][0]["o"],0)}</div>'); scr.append(f'<p class=as>{n}. <b class=z>{" ".join(x["x"])}</b></p>')
    B.append('<div class=bk><h2>듣기 2부분 (15~32)</h2></div>')
    for x in M["M"]:
        a=n+1; h=''
        for q in x["q"]: n+=1; h+=f'<p>{n}. <b class=z>{q["q"]}</b></p>{opts(q["o"],0)}'
        B.append(f'<div class="bk q4">{h}</div>'); scr.append(f'<p class=as>{a}{"~"+str(n) if n>a else ""}. <b class=z>{x["x"]}</b></p>')
    B.append('<div class="bk nq"><h2>독해 1부분 (33~42) <small>보기에서 골라 써요</small></h2></div>')
    for x in M["C"]:
        o=x["o"][:]; R.shuffle(o); h='<div class=bank>'+' '.join(f'<b class=z>{w}</b>' for w in o)+'</div>'
        for s,a in x["q"]: n+=1; h+=f'<p class=fl>{n}. <b class=z>{s.replace("__","（　　）")}</b></p>'; K.append(f'{n} {a}')
        B.append(f'<div class=bk>{h}</div>')
    B.append('<div class=bk><h2>독해 2부분 (43~57)</h2></div>')
    for x in M["R"]:
        h=f'<p class=fl><b class=z>{x["x"]}</b></p>'
        for q in x["q"]: n+=1; h+=f'<p>{n}. <b class=z>{q["q"]}</b></p>{opts(q["o"],0)}'
        B.append(f'<div class="bk q4">{h}</div>')
    B.append('<div class=bk><h2>독해 3부분 (58~64) <small>빈칸에 들어갈 문장의 기호를 써요. 하나는 남아요</small></h2></div>')
    for x in M["S"]:
        t=x["x"]; p=R.sample(range(len(x["o"])),len(x["o"]))
        for i in range(x["n"]): n+=1; t=t.replace(f"[{i+1}]",f"（{n}　　）"); K.append(f'{n} {"ABCDEF"[p.index(i)]}')
        B.append(f'<div class=bk><p class=fl><b class=z>{t}</b></p><div class=o1>'+''.join(f'<span>{"ABCDEF"[a]}. <b class=z>{x["o"][v]}</b></span>' for a,v in enumerate(p))+'</div></div>')
    B.append('<div class="bk nq"><h2>쓰기 1부분 (65~69) <small>그림 설명을 보고 제시어를 넣어 한 문장을 써요</small></h2></div>')
    for w,k,a in M["W"]: n+=1; B.append(f'<div class="bk wq"><p>{n}. 제시어 <b class=z>{w}</b> · 그림: {e(k)}</p><u></u></div>')
    n+=1; z,k,a=M["Z"]; g=''.join('<span></span>' for _ in range(120))
    B.append(f'<div class=bk><h2>쓰기 2부분 (70)</h2><p><b class=z>{z}</b> {e(k)}</p><div class=gr>{g}</div></div>')
    A='<div class="bk na"><h2>정답</h2><p class=as>'+', '.join(K)+'</p></div><div class=bk><h2>쓰기 예시 답</h2>'+''.join(f'<p class=as>{65+i}. <b class=z>{x[2]}</b></p>' for i,x in enumerate(M["W"]))+f'<p class=as>70. <b class=z>{a}</b></p></div><div class=bk><h2>듣기 대본</h2></div>'+''.join(f'<div class=bk>{x}</div>' for x in scr)
    assert n==70
    return f'<div class=src data-id="mock" data-tag="모의고사" data-t="HSK 4급 실전 모의고사" data-g="듣기 32 · 독해 32 · 쓰기 6문항" data-f="PART 10 4급 시험 대비">{"".join(B)}{A}</div>'
toc=''.join(f'<div class=tp><h3>PART {i} {PARTS[i-1][0]} <small>{PARTS[i-1][1]}</small></h3>'+''.join(f'<a href="#x-{c["id"]}"><b>{label(c)}</b>{e(c["t"])}<o></o></a>' for c in S if c["pt"]==i)+'</div>' for i in range(1,11))
cover='<section class="pg cover" data-id="toc"><div class=lab>처음부터 HSK 4급까지</div><h1>중국어<br>전 과정</h1><p class=sub>79장과 보충 10장, 모의고사 1회</p><div class=big><span>中</span><span>文</span></div><div class=bp>Zhōngwén <small>중국어</small></div><div class=nm>이름 <u></u></div></section>'
JS='''
const mm=96/25.4,out=document.getElementById('out');
function pageOf(s,first){const p=document.createElement('section');p.className='pg';p.dataset.id=s.dataset.id;
 p.innerHTML=`<header ${first?`id="x-${s.dataset.id}"`:''} class="${first?'':'mini'}"><div class=tag>${s.dataset.tag}</div><div class=ti><h1>${s.dataset.t}</h1>${first?`<p>${s.dataset.g}</p>`:''}</div>${first?'<div class=box><p>날짜 <u></u> / <u></u></p><p>점수 <u></u></p></div><div class=ring>참<br>잘함</div>':''}</header><div class=in></div><footer><span>${s.dataset.f}</span><span class=no></span></footer>`;out.append(p);return p}
for(const s of document.querySelectorAll('.src')){let p=pageOf(s,true),inn=p.querySelector('.in');
 for(const b of [...s.children]){const lim=p.querySelector('footer').offsetTop-14,brk=(b.classList.contains('nw')||b.classList.contains('nq')||b.classList.contains('na'))&&inn.children.length;
  inn.append(b);const over=b.offsetTop+b.offsetHeight>lim;
  const nx=b.nextElementSibling;
  if((over&&inn.children.length>1)||(brk&&(b.classList.contains('na')||b.offsetTop+b.offsetHeight>lim-30||b.classList.contains('nq')&&b.offsetTop>lim*.55))){p=pageOf(s,false);inn=p.querySelector('.in');const pr=null;inn.append(b)}
 }s.remove()}
// 제목만 남은 덩어리는 다음 쪽으로
for(const p of out.children){const l=p.querySelector('.in').lastElementChild,n=p.nextElementSibling;if(l&&n&&n.dataset.id===p.dataset.id&&l.children.length===1&&l.firstElementChild.tagName==='H2')n.querySelector('.in').prepend(l)}
const all=[...document.querySelectorAll('.pg')];all.forEach((p,i)=>{const o=p.querySelector('.no');if(o)o.textContent=i+1});
window.BAD=[...out.children].map((p,i)=>{const f=p.querySelector('footer').offsetTop,l=p.querySelector('.in').lastElementChild;return[p.dataset.id,Math.round(l.offsetTop+l.offsetHeight-f)]}).filter(x=>x[1]>0);
window.MAP={};all.forEach((p,i)=>(MAP[p.dataset.id]??=[]).push(i));window.READY=1;'''
def write():
    open("course.html","w").write(f'<!DOCTYPE html><html lang=ko><meta charset=utf-8><title>중국어 전 과정 문제집</title>{CSS}{cover}<section class="pg tocp" data-id="toc"><header><div class=tag>목차</div><div class=ti><h1>전 과정 한눈에 보기</h1><p>누르면 그 장으로 가요. 끝낸 장은 동그라미를 칠하세요. PART 7은 4급을 끝낸 뒤에 해도 좋아요.</p></div></header><div class=toc>{toc}</div><footer><span></span><span class=no></span></footer></section><div id=out></div>{"".join(chapter(k,c) for k,c in enumerate(S))}{mk()}<script>addEventListener("load",()=>document.fonts.ready.then(()=>{{{JS}}}))</script>')
if __name__=="__main__":
    write()
    from playwright.sync_api import sync_playwright
    H=os.path.dirname(os.path.abspath(__file__)); O=H+"/../pdf/ch"; os.makedirs(O,exist_ok=True)
    with sync_playwright() as p:
        b=p.chromium.launch(executable_path=os.environ.get("CHROME")); g=b.new_page(viewport=dict(width=794,height=1123)); g.goto("file://"+H+"/course.html"); g.wait_for_function("window.READY===1",timeout=120000)
        print("넘침",g.evaluate("BAD")); mp=g.evaluate("MAP"); print({k:len(v) for k,v in mp.items()}, sum(map(len,mp.values()))); json.dump(mp,open("course_map.json","w"))
        if "--check" in sys.argv: g.pdf(path="/tmp/course.pdf",prefer_css_page_size=True,print_background=True); sys.exit()
        g.pdf(path=H+"/../pdf/course-full.pdf",prefer_css_page_size=True,print_background=True,outline=False)
        for k in mp:
            if k=="toc": continue
            g.evaluate("k=>document.querySelectorAll('.pg').forEach(p=>p.style.display=p.dataset.id===k?'':'none')",k)
            g.pdf(path=f"{O}/{k}.pdf",prefer_css_page_size=True,print_background=True)
