import random, html
from data import *
from abc_zh import *
R=random.Random(7)
e=html.escape
def zp(x,ko=True): return f'<b class=z>{x["z"]}</b> <i>{x["p"]}</i>'+(f' <span class=k>{e(x["k"])}</span>' if ko else '')
pages=[]; SEEN=set()
MAP={}   # 구간 이름 -> 쪽 번호 목록
def mark(k): MAP.setdefault(k,[]).append(len(pages))
IDX=[("abc","병음"),("w1","1주"),("w2","2주"),("w3","3주"),("w4","4주"),("words","단어장"),("ans","정답"),("cards","카드")]
def page(cls,body,foot="",tab=""):
    n=len(pages)+1; aid=f' id="t-{tab}"' if tab and tab not in SEEN else ''; SEEN.add(tab)
    side='' if cls=="cover" else '<aside>'+''.join(f'<a href="#t-{k}" class="{"on" if k==tab else ""}">{v}</a>' for k,v in IDX)+'</aside>'
    pages.append(f'<section class="pg {cls}"{aid}>{side}{body}<footer><span>{foot}</span><span>{n}</span></footer></section>')
def head(tag,title,goal="",score=True):
    sc='<div class=box><p>날짜 <u></u> / <u></u></p><p>시간 <u></u> 분</p></div><div class=ring>참<br>잘함</div>' if score else ''
    return f'<header><div class=tag>{tag}</div><div class=ti><h1>{title}</h1><p>{goal}</p></div>{sc}</header>'
Hh=lambda n,t,s="":f'<h2><em>{n}</em>{t}<small>{s}</small></h2>'
def cells(z,n=8):
    c=list(z); reps=max(1,n//len(c)); o=''
    for r in range(reps):
        for ch in c: o+=f'<span class="c{" g" if r==0 else ""}{" g2" if r==1 and reps>2 else ""}">{ch if r==0 or (r==1 and reps>2) else ""}</span>'
        if r<reps-1: o+='<s></s>'
    return o
def order(l):
    c=[x for x in l["s"] if len(x["t"])>=3 and not re.search("慢|打包",x["z"])]
    return sorted(c,key=lambda x:-len(x["t"]))[:2]
def tilesof(x):
    t=x["t"][:]; t[-1]=t[-1].rstrip("。！？"); q=list(range(len(t)))
    while q==sorted(q): R.shuffle(q)
    return t,q
def shuf(n):
    q=list(range(n))
    while any(i==v for i,v in enumerate(q)): R.shuffle(q)
    return q
ANS=[]
ROAD0=len({x["z"] for l in L for x in l["w"]}); print("words",ROAD0); ROAD0=round(ROAD0,-1)
def tipf(t): return re.sub(r"[A-Za-zÀ-ǿ]+(?: [A-Za-zÀ-ǿ]+)*",lambda m:f"<i>{m[0]}</i>" if any(c.lower() in TM for c in m[0]) else m[0],t)
# ---- cover
page("cover",f'''<div class=sun></div><div class=lab>HSK 4급으로 가는 첫 권 · 하루 두 쪽, 4주</div><h1>여행 중국어<br>한 장씩</h1><p class=sub>발음부터 시작하는 왕초보 학습지 · 매일 10분</p>
<div class=big><span>你</span><span>好</span></div><div class=bp>nǐ hǎo <small>니하오</small></div><div class=nm>이름 <u></u></div>''')
# ---- how to + tracker
plan=''
for w,nm in enumerate(WEEKS):
    plan+=f'<div class=wk><h3>{w+1}주 {nm}</h3>'+''.join(f'<a class=d href="#d{l["n"]}"><b>{l["n"]}</b>{l["t"]}<o></o></a>' for l in L[w*5:w*5+5])+f'<div class="d t"><b>✓</b>{w+1}주 확인 시험<o></o></div></div>'
page("how",head("시작","이렇게 공부해요","하루에 앞뒤 한 장(두 쪽)만 풀어요. 밀려도 몰아서 하지 말고 다음 장으로 가세요.",0)+'''
<ol class=steps><li><b>듣고 따라 읽기</b>학습 페이지에서 소리를 듣고, 3번씩 소리 내어 읽은 뒤 네모에 체크해요.</li><li><b>쓰면서 눈에 익히기</b>회색 글자를 따라 쓰고 빈칸에 한 번 더 써요. 지금은 외워 쓰지 못해도 괜찮아요. 획에 손을 익히는 단계예요.</li><li><b>문제 풀기</b>뒷장은 앞장을 보지 않고 풀어요. 맨 위 “어제 복습”은 꼭 소리 내서 말해요.</li><li><b>채점하기</b>정답은 책 뒤에 있어요. 틀린 문장은 다음 날 한 번 더 읽어요.</li></ol>
<p class=note>답은 한자, 병음(알파벳 발음), 한글 중 편한 것으로 써도 돼요. 이 책의 목표는 입을 떼는 것이에요. 한글 발음은 첫 주의 보조 바퀴예요. HSK까지 가려면 2주차부터는 병음을 먼저 보세요.</p>'''+Hh("","4주 진도표","끝낸 날에 동그라미를 칠해요")+f'<div class=plan>{plan}</div>')
# ---- alphabet
def tb(g,c): return ''.join(f'<h3 class=gh>{a}</h3><div class="ab {c}">'+''.join(f'<div><i>{x["s"]}</i><small>{x["h"]}</small><p><b class=z>{x["z"]}</b> <i>{x["p"]}</i></p></div>' for x in l)+'</div>' for a,l in g)
page("abc",head("병음 1","중국어의 알파벳: 자음 21개","병음은 한자 소리를 알파벳으로 적은 거예요. 성모(자음)를 먼저 읽어요.",0)+tb(INI,"i")+'<p class=note>읽는 법: b는 “보”처럼 모음을 살짝 붙여 읽어요. 한글은 비슷한 소리일 뿐이니 꼭 페이지에서 들어 보세요.</p>'+Hh("","따라 쓰고 읽기","한 줄에 소리 내어 두 번씩")+''.join('<div class=wl>'+''.join(f'<i>{s}</i>' for s in r.split())+'</div>' for r in ["b p m f d t n l","g k h j q x","zh ch sh r z c s"]),"",'abc')
page("abc",head("병음 2","모음 36개","운모(모음)는 자음 뒤에 붙어요. 외우지 말고 읽는 법을 찾아보는 표로 쓰세요.",0)+tb(FIN,"f")+'<div class=tip><b>헷갈리는 표기 네 가지</b><br>'+'<br>'.join(f'{i+1}. {tipf(r)}' for i,r in enumerate(RULE))+'</div>',"",'abc')
mark("abc_end")
# ---- tones
def tone_svg(n):
    d={1:"M10 14H90",2:"M10 60L90 12",3:"M10 40Q38 92 52 70T90 28",4:"M10 10L90 78"}[n]
    return f'<svg viewBox="0 0 100 90"><path d="M5 5H95M5 25H95M5 45H95M5 65H95M5 85H95" stroke="#d9d4c5" stroke-width="1"/><path d="{d}" fill="none" stroke="#e5352b" stroke-width="7" stroke-linecap="round"/></svg>'
T=[("1성","mā","妈","엄마","높고 평평하게. “솔~” 음을 유지해요."),("2성","má","麻","삼베","아래에서 위로. 놀라서 “뭐?” 할 때처럼."),("3성","mǎ","马","말","낮게 눌렀다가 살짝 올려요. “아~ 그렇구나”의 아~."),("4성","mà","骂","욕하다","위에서 아래로 뚝. 단호하게 “야!” 하듯이.")]
tq=[("你好",'3성 + 3성'),("谢谢",'4성 + 경성'),("再见",'4성 + 4성'),("中国",'1성 + 2성'),("韩国",'2성 + 2성'),("咖啡",'1성 + 1성')]
def nomark(p): return "".join(("ü" if TM[c][0]=="v" else TM[c][0]) if c in TM else c for c in p)
mark("prep"); page("prep",head("준비 1","성조: 소리의 높낮이","같은 “마”라도 높낮이가 다르면 다른 단어가 돼요.")+'<div class=tones>'+''.join(f'<div><h3>{a} <i>{b}</i></h3>{tone_svg(i+1)}<p><b class=z>{c}</b> {d}</p><p>{x}</p></div>' for i,(a,b,c,d,x) in enumerate(T))+'</div><p class=note>부호가 없으면 <b>경성</b>이에요. 짧고 가볍게 툭 붙여요. 예: 吗 <i>ma</i> (~예요?)</p>'
 +Hh(1,"소리 내어 읽기","한 줄에 3번씩")+'<div class=reads>'+''.join(f'<div><i>{a}</i><span class=ck>□ □ □</span></div>' for a in ["mā má mǎ mà","bā bá bǎ bà","nī ní nǐ nì","hāo háo hǎo hào"])+'</div>'
 +Hh(2,"성조 부호 그리기","단어 위에 알맞은 부호를 그려요")+'<div class=mk>'+''.join(f'<div><b class=z>{z}</b><i>{nomark(" ".join(syl(z)))}</i><small>{q}</small></div>' for z,q in tq)+'</div>'
 +'<div class=tip><b>소리가 바뀌는 두 가지</b> ① 3성이 연달아 나오면 앞의 3성은 2성처럼 읽어요. 你好는 <i>nǐ hǎo</i>라고 쓰고 <i>ní hǎo</i>처럼 말해요. ② 不(<i>bù</i>)와 一(<i>yī</i>)는 뒤에 오는 소리에 따라 성조가 바뀌어요. 이 책은 바뀐 소리(<i>bú yào</i>, <i>yí ge</i>)로 적어 두었으니 보이는 대로 읽으면 돼요.</div>')
ANS.append(("준비 1",["② "+", ".join(f'{z} {" ".join(syl(z))}' for z,_ in tq)]))
# ---- sounds
snd=[("zh · ch · sh · r","혀끝을 말아 올려 입천장 가까이 대고 내요.","这 zhè · 吃 chī · 是 shì · 热 rè"),("z · c · s","혀끝을 앞니 뒤에 대고 “ㅉ · ㅊ · ㅆ”.","再 zài · 菜 cài · 三 sān"),("j · q · x","입꼬리를 옆으로 당기고 “지 · 치 · 시”.","见 jiàn · 请 qǐng · 谢 xiè"),("f","윗니를 아랫입술에 대요. 영어 f와 같아요.","饭 fàn · 服 fú"),("r","ㄹ이 아니에요. 혀를 만 채로 “르”와 “즈” 사이.","人 rén · 肉 ròu"),("ü","입술을 “우”로 고정하고 “이” 소리를 내요.","女 nǚ · 旅 lǚ · 去 qù(점 생략)"),("e","“에”가 아니라 “으어”에 가까워요.","喝 hē · 的 de"),("-n / -ng","n은 혀끝을 붙여 끝내고, ng는 콧소리로 끝내요.","饭 fàn / 放 fàng")]
mm=[("chī","먹다","吃"),("shì","~이다","是"),("qù","가다","去"),("rén","사람","人"),("cài","요리","菜"),("nǚ","여자","女")]
q=shuf(6)
mark("prep"); page("prep",head("준비 2","한국어에 없는 소리","병음은 알파벳이지만 영어처럼 읽지 않아요. 이 여덟 가지만 조심하세요.")+'<div class=snd>'+''.join(f'<div><i>{a}</i><p>{b}<br><b>{c}</b></p></div>' for a,b,c in snd)+'</div>'
 +Hh(1,"듣고 따라 읽기","두 소리의 차이를 느껴 보세요")+'<div class=reads>'+''.join(f'<div><i>{a}</i><span class=ck>□ □ □</span></div>' for a in ["zhī – zī – jī","chī – cī – qī","shī – sī – xī","lù – lǜ"])+'</div>'
 +Hh(2,"줄로 잇기","소리와 뜻을 이어요")+'<div class=match>'+''.join(f'<div><b class=z>{mm[i][2]}</b> <i>{mm[i][0]}</i><o></o><o class=r></o><span>{mm[q[i]][1]}</span></div>' for i in range(6))+'</div>'
 +'<div class=tip><b>안심하세요</b> 발음이 완벽하지 않아도 상황과 손짓이 도와줘요. 가장 먼저 챙길 것은 성조예요.</div>')
ANS.append(("준비 2",["② "+", ".join(f'{a} {b}' for a,b,_ in mm)]))
# ---- lessons
def lesson(l):
    n=l["n"]; ten=len(l["w"])>6
    rows=''.join(f'<div class=row><div class=wd><b class=z>{x["z"]}</b><p><i>{x["p"]}</i> <small>{x["h"]}</small><br>{e(x["k"])}</p></div><div class=tr>{cells(x["z"],3 if ten else 8)}</div></div>' for x in l["w"])
    ss=''.join(f'<div class=sn><span class=ck>□□□</span><div><b class=z>{x["z"]}</b><p><i>{x["p"]}</i> <small>{x["h"]}</small></p></div><span class=k>{e(x["k"])}</span></div>' for x in l["s"])
    page("a",head(f"{n}일 앞",l["t"],l["g"])+Hh(1,"단어 익히기","읽으면서 회색 글자를 따라 써요")+f'<div class="rows{" two" if ten else ""}">{rows}</div>'+Hh(2,"핵심 문장 말하기","소리 내어 3번 읽고 네모에 체크")+ss+f'<div class=tip><b>한 줄 팁</b> {tipf(l["tip"])}</div>',f'{l["wk"]+1}주 {WEEKS[l["wk"]]}',f'w{l["wk"]+1}'); MAP[f"d{n}"]=[len(pages)-1,len(pages)]; pages[-1]=pages[-1].replace("<header>",f'<header id="d{n}">',1)
    A=[]; b=''; k=1
    if n>1:
        rv=[L[n-2]["s"][0],L[n-2]["s"][2]]+([L[n-4]["s"][1]] if n>3 else [])
        b+=Hh(k,"어제 복습","한국어를 보고 중국어로 말한 뒤, 되면 체크")+'<div class=rv>'+''.join(f'<div>□ {e(x["k"])}</div>' for x in rv)+'</div>'
        A.append("① "+" / ".join(zp(x,0) for x in rv)); k+=1
    ws=l["w"][:6] if not ten else [l["w"][i] for i in (1,3,5,6,8,9)]
    q=shuf(6); N="①②③④⑤"
    b+=Hh(k,"줄로 잇기","뜻이 같은 것끼리")+'<div class=match>'+''.join(f'<div><b class=z>{ws[i]["z"]}</b> <i>{ws[i]["p"]}</i><o></o><o class=r></o><span>{e(ws[q[i]]["k"])}</span></div>' for i in range(6))+'</div>'
    A.append(N[k-1]+" "+", ".join(f'{x["z"]} = {e(x["k"])}' for x in ws)); k+=1
    bl=[x for x in l["s"] if x["b"]][:4]
    bank=[]
    for x in bl:
        i=[t.rstrip("，。！？") for t in x["t"]].index(x["b"]); bank.append((x["b"],x["tp"][i]))
    bk=bank[:]; R.shuffle(bk)
    assert len(set(bank))==len(bank),bank
    def bl_html(x):
        i=[t.rstrip("，。！？") for t in x["t"]].index(x["b"]); t=x["t"][:]; t[i]='<u></u>'+t[i][len(x["b"]):]
        return f'<div class=bl><b class=z>{"".join(t)}</b><span>{e(x["k"])}</span></div>'
    b+=Hh(k,"빈칸 채우기","보기에서 골라 써요")+'<div class=bank>'+''.join(f'<span><b class=z>{z}</b> <i>{p}</i></span>' for z,p in bk)+'</div>'+''.join(map(bl_html,bl))
    A.append(N[k-1]+" "+", ".join(f'{z}' for z,p in bank)); k+=1
    b+=Hh(k,"순서 맞추기","네모 안에 순서를 숫자로 써요"); o=[]
    for x in order(l):
        t,qq=tilesof(x); b+=f'<div class=od><span>{e(x["k"])}</span><div>'+''.join(f'<span><b class=z>{t[j]}</b><o></o></span>' for j in qq)+'</div></div>'
        o.append(f'{x["z"]} ({"-".join(str(j+1) for j in qq)})')
    A.append(N[k-1]+" "+" / ".join(o)); k+=1
    b+=Hh(k,"대화 완성하기","‘나’의 말을 쓰고, 소리 내어 역할극을 해요")+'<div class=talk>'
    for x in l["d"]:
        b+= f'<div class=me><em>나</em><p>{e(x["k"])}<u></u></p></div>' if x["a"]=="나" else f'<div><em>{x["a"]}</em><p><b class=z>{x["z"]}</b> <i>{x["p"]}</i><br><span class=k>{e(x["k"])}</span></p></div>'
    b+='</div>'
    A.append(N[k-1]+" "+" / ".join(zp(x,0) for x in l["d"] if x["a"]=="나"))
    page("b",head(f"{n}일 뒤",l["t"],"앞장을 보지 않고 풀어 보세요.")+b,f'{l["wk"]+1}주 {WEEKS[l["wk"]]}',f'w{l["wk"]+1}')
    ANS.append((f"{n}일 {l['t']}",A))
def test(w):
    ls=L[w*5:w*5+5]; A=[]
    pool=[x for l in ls for x in (l["w"] if len(l["w"])<7 else [l["w"][i] for i in(1,3,6,9)])]
    pick=[R.choice(l["w"] if len(l["w"])<7 else l["w"][5:9]) for l in ls for _ in (0,1)]
    seen=[]; 
    for l in ls:
        c=(l["w"] if len(l["w"])<7 else l["w"][3:9])[:]; R.shuffle(c); seen+=c[:2]
    b=Hh(1,"뜻 고르기","맞는 뜻에 동그라미 (4점씩, 40점)")+'<div class=mc>'; a=[]
    for i,x in enumerate(seen):
        c=[y["k"] for y in pool if y["k"]!=x["k"]]; c=R.sample(c,2); pos=R.randrange(3); c.insert(pos,x["k"])
        b+=f'<div>{i+1}. <b class=z>{x["z"]}</b> <p>'+' '.join(f'<span>{"ㄱㄴㄷ"[j]}. {e(v)}</span>' for j,v in enumerate(c))+'</p></div>'; a.append(f'{i+1} {"ㄱㄴㄷ"[pos]}')
    A.append("① "+", ".join(a))
    b+='</div>'+Hh(2,"읽고 뜻 쓰기","한국어로 (6점씩, 30점)")
    rd=[l["s"][3 if l["n"]!=5 else 2] for l in ls]
    b+=''.join(f'<div class=bl><b class=z>{x["z"]}</b><i>{x["p"]}</i><u class=w></u></div>' for x in rd); A.append("② "+" / ".join(e(x["k"]) for x in rd))
    b+=Hh(3,"상황 보고 말하기","중국어로 말하고 써요. 소리 내어 말했으면 정답 (6점씩, 30점)")
    sp=[l["s"][{2:1,3:3,7:0,14:1}.get(l["n"],0)] for l in ls]
    sp=[x if x not in rd else ls[i]["s"][1] for i,x in enumerate(sp)]
    b+=''.join(f'<div class=sit><p>{i+1}. “{e(x["k"])}”라고 말하고 싶어요.</p><u></u></div>' for i,x in enumerate(sp)); A.append("③ "+" / ".join(zp(x,0) for x in sp))
    b+='<div class=tot><span>내 점수 <u></u> / 100</span><span>90점 이상: 다음 주로! · 70~89점: 틀린 문장만 다시 읽기 · 69점 이하: 이번 주 앞장을 한 번 더 읽고 가기</span></div>'
    page("t",head(f"{w+1}주 시험",f"{WEEKS[w]} 확인 시험","이번 주에 배운 것만 나와요."
      )+b,f'{w+1}주 {WEEKS[w]}',f'w{w+1}'); MAP[f"w{w+1}"]=[len(pages)-1,len(pages)]
    ANS.append((f"{w+1}주 확인 시험",A))
    d=Hh(1,"바꿔 말하기","틀은 그대로, 단어만 바꿔서 소리 내어 말해요")
    for z,k,ws in DR[w]:
        d+=f'<div class=dr><div class=fr><b class=z>{z.replace(" ","").replace("%","<u></u>")}</b><span>{k.replace("%","~")}</span></div><div class=wx>'
        for x in ws:
            a,kk=x.split("|"); d+=f'<div>□ <b class=z>{a.replace(" ","")}</b> <i>{py(parse(a))}</i> <span>{k.replace("%",kk)}</span></div>'
        d+='</div></div>'
    d+=Hh(2,"나만의 문장","위의 틀로 내가 여행에서 쓸 말을 두 개 만들어요")+'<div class=sit><u></u></div>'*2+Hh(3,"틀린 문장 다시 쓰기","이번 주에 헷갈렸던 문장을 골라 써요")+'<div class=sit><u></u></div>'*4
    page("drp",head(f"{w+1}주 연습","단어만 갈아 끼우기","시험지 뒷면이에요. 여행 회화는 틀 몇 개로 대부분 해결돼요.")+d,f'{w+1}주 {WEEKS[w]}',f'w{w+1}')
for l in L:
    lesson(l)
    if l["n"]%5==0: test(l["wk"])
# signs
q=shuf(12)
mark("signs"); page("sg",head("보너스","눈으로 읽는 간판","소리는 몰라도 돼요. 글자 모양과 뜻만 익혀 두면 길에서 바로 써먹어요.")+'<div class=signs>'+''.join(f'<div><b class=z>{x["z"]}</b><i>{x["p"]}</i><span>{x["k"]}</span></div>' for x in SG)+'</div>'
 +Hh(1,"어디로 갈까요?","위를 가리고 풀어 보세요")+''.join(f'<div class=sit><p>{t}</p></div>' for t in ["1. 문에 <b class=z>拉</b>라고 쓰여 있어요. 문을 ( 민다 / 당긴다 )","2. 밖으로 나가려면 ( <b class=z>入口</b> / <b class=z>出口</b> )","3. 여자 화장실은 ( <b class=z>男</b> / <b class=z>女</b> )","4. 입장료가 없는 곳은 ( <b class=z>免费</b> / <b class=z>售票处</b> )","5. <b class=z>禁止拍照</b> 앞에서는 사진을 ( 찍어도 된다 / 찍으면 안 된다 )"]))
ANS.append(("보너스 간판",["1 당긴다, 2 出口, 3 女, 4 免费, 5 찍으면 안 된다"]))
# roadmap
RM=[("1권 여행 중국어","4주","지금 이 책. 발음, 기본 어순, 여행 회화",ROAD0,0),("2권 HSK 1·2급","8주","시간·장소·이유 말하기, 了 过 比 기초",500,0),("3권 HSK 3급","10주","把 구문, 정도·결과 보어, 짧은 글 읽기",1000,0),("4권 HSK 4급 (상)","10주","접속사(不但~而且, 虽然~但是), 듣기 속도 올리기",1500,0),("5권 HSK 4급 (하)","10주","추상 어휘, 긴 글 독해, 문장 쓰기",2000,0),("실전 모의고사","6주","새 형식 모의고사, 틀린 유형 보충",2000,1)]
page("rd",head("다음 길","HSK 4급까지 가는 길","처음부터 하루 30~40분, 주 5일이면 약 1년(48주)을 잡아요.",0)
 +'<div class=goal><div><b>2,000</b>누적 단어</div><div><b>1,096</b>읽는 한자</div><div><b>400</b>손으로 쓰는 한자</div><div><b>339</b>누적 문법 항목</div></div><p class=note>2025년 11월에 발표된 새 대강(HSK 3.0)의 4급 기준이에요. 정기 시험은 2026년 12월 13일부터 이 기준으로 바뀌었어요. 예전 4급(1,200단어) 교재를 고르면 단어가 모자라니, 표지에 “HSK 3.0” 또는 “신대강”이 있는지 확인하세요.</p>'
 +Hh("","단계별 계획","막대는 그 권을 마쳤을 때의 누적 단어 수")+''.join(f'<div class=rm><div><h3>{a}</h3><p>{w}</p></div><div><div class=rb><s style="width:{n/20}%"></s><em>{"복습" if z else ("약 " if i==0 else "")+format(n,",")+"개"}</em></div><p>{d}</p></div></div>' for i,(a,w,d,n,z) in enumerate(RM))
 +Hh("","1권을 하면서 미리 해 둘 것")+'<ul class=ul><li>한글 발음은 1주차까지만. 듣기 시험에서는 병음과 성조가 점수를 가려요.</li><li>4급은 손으로 쓰는 한자가 400자예요. 회색 글자를 따라 쓰는 칸을 건너뛰지 마세요.</li><li>휴대폰에 중국어 병음 키보드를 깔고 그날 문장 한 개를 직접 쳐 보세요.</li></ul>')
# word list
W=[(l["n"],x) for l in L for x in l["w"]]; H=-(-len(W)//2)
for p in (0,1):
    mark("words"); c=W[p*H:(p+1)*H]; q=-(-len(c)//2)
    page("wpg",head("단어장",f"1권 단어 {len(W)}개 "+("(1)" if p==0 else "(2)"),"한쪽을 가리고 외워요. 세 번 맞힌 단어에 체크!",0)+'<div class=wb>'+''.join('<div>'+''.join(f'<p><em>{n}</em><b class=z>{x["z"]}</b><i>{x["p"]}</i><span>{e(x["k"])}</span><s>□</s></p>' for n,x in part)+'</div>' for part in (c[:q],c[q:]))+'</div>',"왼쪽 숫자는 배운 날",'words')
# answers flow
an=''.join(f'<div class=an><h3>{t}</h3>'+''.join(f'<p>{a}</p>' for a in A)+'</div>' for t,A in ANS)
chunks=[ANS[:10],ANS[10:19],ANS[19:]]
for i,c in enumerate(chunks):
    for t,_ in c:
        m=re.match(r"(\d+)일",t); m2=re.match(r"(\d)주",t)
        if m: MAP[f"a_d{m[1]}"]=[len(pages)]
        if m2: MAP[f"a_w{m2[1]}"]=[len(pages)]
    mark("ans"); page("ans",head("정답","정답과 풀이" if i==0 else "정답과 풀이 (계속)","대화는 뜻이 통하면 정답이에요. 순서 맞추기의 숫자는 왼쪽 네모부터 적은 답이에요.",0)+'<div class=anw>'+''.join(f'<div class=an><h3>{t}</h3>'+''.join(f'<p>{a}</p>' for a in A)+'</div>' for t,A in c)+'</div>','','ans')
# checklist
page("ck2",head("졸업","1권 졸업 체크","책을 덮고 중국어로 할 수 있으면 체크해요. 16개 이상이면 2권으로!",0)+'<div class=cl>'+''.join(f'<div><span class=ck>□</span><b>{l["n"]}</b><p>{l["g"]}</p></div>' for l in L)+'</div><div class=tot><span>체크한 개수 <u></u> / 20</span><span>16개 미만이면 못 한 날의 앞장만 다시 읽고 오세요.</span></div>')
# cards
find={x["z"]:x for l in L for x in l["s"]+l["d"]}
C=["不好意思，我听不懂。","请说慢一点。","这个多少钱？","我要这个。","不要，谢谢。","请给我菜单。","不要放香菜。","不要太辣。","我对花生过敏。","服务员，买单！","可以刷卡吗？","洗手间在哪里？","地铁站在哪里？","请去这个地址。","在这里停吧。","你好，我要入住。","可以寄存行李吗？","可以帮我拍照吗？","我不舒服。","请帮帮我！"]
for p in (0,1):
    mark("cards"); page("cd",head("회화 카드","잘라서 지갑에 쏙","말이 안 통하면 글자를 보여 주세요. 양면으로 뽑으면 앞뒤로 쓸 수 있어요.",0)+'<div class=cards>'+''.join(f'<div><span>{e(x["k"])}</span><b class=z>{x["z"]}</b><i>{x["p"]}</i><small>{x["h"]}</small></div>' for x in map(find.get,C[p*10:p*10+10]))+'</div>','','cards')
B="node_modules/"
css=open('book.css').read()
open('book.html','w').write(f'''<!DOCTYPE html><html lang=ko><meta charset=utf-8><title>여행 중국어 한 장씩</title><link rel=stylesheet href="{B}lxgw-wenkai-webfont/lxgwwenkai-regular.css"><link rel=stylesheet href="{B}@fontsource/jua/index.css"><link rel=stylesheet href="{B}@fontsource/andika/index.css"><link rel=stylesheet href="{B}@fontsource/andika/700.css"><link rel=stylesheet href="{B}@fontsource/ibm-plex-sans-kr/400.css"><link rel=stylesheet href="{B}@fontsource/ibm-plex-sans-kr/600.css"><style>{css}</style>{"".join(pages)}''')

import json; MAP["n"]=len(pages); MAP["abc"]=[2,3]; json.dump(MAP,open("map.json","w")); print(MAP)
# 하루치 PDF 끝에 붙는 정답 한 장씩
P0=len(pages); X=[]
for t,A in ANS:
    m=re.match(r"(\d+)(일|주)",t)
    if m: X.append((("d" if m[2]=="일" else "w")+m[1],f'<section class="pg ax" data-x="{"d" if m[2]=="일" else "w"}{m[1]}">{head("정답",t,"다 풀고 나서 보세요. 대화는 뜻이 통하면 정답이에요.",0)}'+''.join(f'<p>{a}</p>' for a in A)+'<footer><span>순서 맞추기의 숫자는 왼쪽 네모부터 적은 답이에요.</span><span></span></footer></section>'))
s=open('book.html').read(); open('book.html','w').write(s+"".join(x for _,x in X))
