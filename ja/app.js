// 화면. 교재는 book.js·path.js·render.js, 30일 과정은 data.js, 획순은 strokes.js에 있다.
{
const $=i=>document.getElementById(i),DAYS=[...K1,D10,...K2,D14,...C,D30],cls=d=>d<11?'hi':d<15?'kt':'ta';
const ja=(s,c='')=>`<span lang="ja" class="${c}">${s}</span>`,sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
// 저장: 이 브라우저에만 남는다
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem('ja-'+k)??localStorage.getItem('lan.ja.'+k))??d}catch(e){return d}},keep=(k,v)=>{try{localStorage.setItem('ja-'+k,JSON.stringify(v))}catch(e){}};
let done=load('score',{}),fin=load('fin',{}),know=load('know',{}),mine=load('mine',[]);
let cfin=load('cfin',{}),cs=load('cscore',{}),opt=load('opt',{fu:true,hg:true});
const CB=Object.fromEntries(BOOK.map(c=>[c.n,c])),cname=c=>c.n>97?'더하기 '+(c.n-97):'CH'+String(c.n).padStart(2,'0'),cok=n=>cfin[n]||cs[n]>=80,cnext=()=>ROUTE.find(n=>!cok(n))||ROUTE[ROUTE.length-1],stepOf=n=>STEPS.findIndex(s=>s.c.includes(n)),scl=i=>['hi','hi','hi','ta','kt','kt','ta','ta','hi','kt','ta'][i],pad3=n=>String(n).padStart(3,'0');
let chn=1,ans={},rev=null;
let view='kana',day=1,ch='',kana='あ',set='h',q=null,ink=[],find='',shown={},timer=0;
let vf={t:'',d:'',k:'',hj:false,hm:false},deck=null;
const save=()=>keep('score',done),ok=d=>fin[d]||done[d]>=80,today=()=>(DAYS.find(o=>!ok(o.d))||DAYS[29]).d,pad2=d=>String(d).padStart(2,'0');
// 소리
const syn=window.speechSynthesis;let voice=null;
const pick=()=>{const v=syn?syn.getVoices():[];voice=v.find(x=>/^ja/i.test(x.lang))||null;$('warn').hidden=!!voice||(!!syn&&!v.length&&!pick.late)};
if(syn)syn.addEventListener?.('voiceschanged',pick);pick();setTimeout(()=>{pick.late=1;pick()},2500);
const kata=s=>[...s].map(c=>/[ぁ-ゖ]/.test(c)?String.fromCharCode(c.charCodeAt(0)+96):c).join('');
const say=(t,slow)=>{if(!syn)return;syn.cancel();const u=new SpeechSynthesisUtterance(t.length==1?kata(t):t.replace(/[／・]/g,'、').replace(/[（）]/g,' '));u.lang='ja-JP';if(voice)u.voice=voice;u.rate=slow?.55:.9;syn.speak(u)};
const sayAll=l=>{if(!syn)return;syn.cancel();const vs=syn.getVoices().filter(x=>/^ja/i.test(x.lang));l.forEach(([w,t])=>{const u=new SpeechSynthesisUtterance(t);u.lang='ja-JP';const v=vs[w%Math.max(1,vs.length)]||voice;if(v)u.voice=v;u.pitch=vs.length>1?1:w?.75:1.15;u.rate=.92;syn.speak(u)})};
const pl=t=>`<div class="play"><button class="btn on" data-say="${t}">듣기</button><button class="btn" data-say="${t}" data-slow="1">천천히</button></div>`;
const list=a=>`<div class="ls">${a.map(e=>`<div><div>${ja(e[0],'jp')}<p><b>${e[2]}</b>${e[3]}</p>${e[1]!=e[0]?`<small lang="ja">${e[1]}</small>`:''}</div>${pl(e[1])}</div>`).join('')}</div>`;
const words=(a,c='')=>`<div class="wd ${c}">${a.map(w=>`<button data-say="${w[1]}">${ja(w[0])}<b>${w[2]}</b><small>${w[3]}</small></button>`).join('')}</div>`;
const chars=o=>o.d==10?[...o.tab.map(t=>t[1]).join('')]:o.d==14?[...'シツソンクワアマ']:o.c?[...o.c]:[];
let sn=0;const sec=(h,s,b)=>`<section id="s${sn++}"><h3>${h}</h3><p class="sub">${s}</p>${b}</section>`;
const board=()=>{const k=STROKES[ch];return `<path class="gd" d="M54.5 3V106M3 54.5H106"/>${k[0].map(d=>`<path class="gh" d="${d}"/>`).join('')}<g id="an"></g><g id="me">${ink.map(p=>`<polyline class="me" points="${p}"/>`).join('')}</g>`};
const anim=()=>{const g=$('an');if(!g)return;clearTimeout(timer);const rm=matchMedia('(prefers-reduced-motion:reduce)').matches;g.innerHTML=STROKES[ch][0].map(d=>`<path class="st" d="${d}"/>`).join('');if(rm)return;let t=0;for(const p of g.children){const l=p.getTotalLength(),d=Math.max(260,l*9);p.style.strokeDasharray=l+' '+l;p.style.opacity=0;p.animate([{strokeDashoffset:l,opacity:1},{strokeDashoffset:0,opacity:1}],{duration:d,delay:t,fill:'forwards'});t+=d+160}};
const pool=o=>{let i=[];const n=o.d;
 if(chars(o).length){const cs=chars(o).filter(c=>c!='ヲ'&&c!='を'),near=cs.map(c=>R[c]);cs.forEach(c=>{const wr=[...new Set(near)].filter(x=>x!=R[c]);i.push({k:'이 글자는 어떻게 읽을까요?',q:ja(c),s:c,a:R[c],o:sh(wr).slice(0,3),x:`${ja(c)} = ${R[c]}`});i.push({k:'소리에 맞는 글자는?',q:R[c],s:c,a:c,j:1,o:sh(cs.filter(x=>R[x]!=R[c])).slice(0,3),x:`${ja(c)} = ${R[c]}`})})}
 const E=o.e||o.w||[],add=(a)=>a.forEach(e=>{const ot=a.filter(x=>x!=e&&x[3]!=e[3]);i.push({k:'듣고 뜻을 고르세요.',L:1,q:ja(e[0]),s:e[1],a:e[3],o:sh(ot.map(x=>x[3])).slice(0,3),x:`${ja(e[0])} ${e[2]} · ${e[3]}`});i.push({k:'일본어로 뭐라고 할까요?',q:e[3],s:e[1],a:e[0],j:1,o:sh(ot.map(x=>x[0])).slice(0,3),x:`${ja(e[0])} ${e[2]}`})});
 if(n<30){add(E);if(o.h)o.h.forEach(h=>{const j=/[ぁ-んァ-ン]/.test(h[4]);i.push({k:'상대가 이렇게 말해요. 알맞은 반응은?',q:ja(h[0]),s:h[1],a:h[4],j,o:[h[5],h[6]],x:`${h[2]} · ${h[3]}`,must:1})})}
 else o.m.forEach(m=>i.push({k:m[0],q:m[1],s:m[2],a:m[2],j:1,o:sh(o.m.filter(x=>x!=m).map(x=>x[2])).slice(0,3),x:`${ja(m[2])} ${m[3]}`}));
 const must=i.filter(x=>x.must);return sh([...must,...sh(i.filter(x=>!x.must)).slice(0,10-must.length)]).map(x=>({...x,op:sh([x.a,...x.o])}))};
const quiz=()=>{const b=$('quiz');if(!b)return;if(!q){b.innerHTML=`<p style="margin-top:0">${done[day]!=null?`최고 점수는 ${done[day]}점이에요. `:''}10문제 중 8문제를 맞히면 그날 학습이 완료돼요.</p><button class="btn on" data-go="start">퀴즈 시작</button>`;return}
 if(q.i>=q.l.length){b.innerHTML=`<p class="qq" style="font-family:Jua">${q.n*10}점</p><p>${q.n>=8?'완료했어요. 내일 학습으로 넘어가도 좋아요.':'아래 표현을 한 번 더 듣고 다시 풀어 보세요.'}</p>${q.bad.map(x=>`<p>${x}</p>`).join('')}<div class="row"><button class="btn" data-go="start">다시 풀기</button>${q.n>=8&&day<30?`<a class="btn on" href="#day-${day+1}">${day+1}일째로</a>`:''}</div>`;return}
 const x=q.l[q.i],an=q.p!=null;b.innerHTML=`<b>${q.i+1} / ${q.l.length}</b> ${x.k}<div class="qq">${x.L&&!an?`<button class="btn on" data-say="${x.s}">소리 듣기</button> ${voice?'':x.q}`:x.q}</div><div class="op">${x.op.map((o,i)=>`<button data-op="${i}" ${an?'disabled':''} class="${an?(o==x.a?'r':i==q.p?'w':''):''}">${x.j?ja(o):o}</button>`).join('')}</div><div class="fb">${an?`<p style="margin:0 0 10px">${x.op[q.p]==x.a?'맞았어요. ':'아쉬워요. '}${x.x}</p><button class="btn on" data-go="next">다음</button>`:''}</div>`};
const talk=()=>{const b=$('talk');if(b)b.innerHTML=DAYS[day-1].g.map((l,i)=>l[0]=='A'?`<div class="A">${ja(l[1])}<small>${l[3]}</small><small>${l[4]}</small><button class="btn" data-say="${l[2]}" style="margin-top:6px">듣기</button></div>`:`<div class="B"><small>${l[4]}</small>${shown[i]?`${ja(l[1])}<small>${l[3]}</small><button data-say="${l[2]}">듣기</button>`:`<button data-show="${i}">말해 본 뒤 정답 보기</button>`}</div>`).join('')};
const road=()=>{const L=STEPS.slice(0,9),mx=4;return `<div class="hd"><h2>N2까지 21개월</h2></div><p class="lead">하루 1시간 30분을 꾸준히 했을 때의 계획이에요. 2027년 1월에 시작하면 2028년 9월에 교재를 마치고, 12월 시험까지 모의고사로 다듬을 시간이 남아요. 문화와 의전 단계는 시험과 따로, 원하는 때에 끼워 넣으세요.</p><div class="acts"><a class="btn on" href="#ch-${cnext()}">이어서 공부하기</a></div><div class="rm" style="margin-top:20px">${STEPS.map((s,i)=>`<div class="${scl(i)}"><h3>${i+1}단계 ${s.t}</h3><div><span style="width:${s.m/mx*100}%">${s.m==.5?'2주':s.m==2.5?'2개월 반':s.m+'개월'}</span></div><p>${s.k} · ${s.c.length}장 가운데 ${s.c.filter(cok).length}장 완료</p><p>${s.d}</p></div>`).join('')}</div>`+sec('교재만으로 부족한 것','이 부분은 바깥 자료로 채워야 해요.',`<div class="wd" style="grid-template-columns:repeat(auto-fill,minmax(230px,1fr))"><p class="tip" style="margin:0"><b>단어</b><br>이 교재에는 약 ${(Math.floor(WS.length/100)*100).toLocaleString()}개가 있어요. N2는 흔히 6,000개 안팎으로 어림하니, 5단계부터 단어장 한 권을 함께 쓰세요.</p><p class="tip" style="margin:0"><b>실제 속도의 듣기</b><br>이 사이트의 소리는 기계 음성이에요. 6단계부터 뉴스나 드라마를 하루 10분씩 들으세요.</p><p class="tip" style="margin:0"><b>실제 길이의 모의고사</b><br>97장은 줄인 연습용이에요. 시험 두 달 전부터 공식 문제집을 시간 재고 푸세요.</p></div>`)+sec('N2 합격 기준','합계와 과목별 최저점을 둘 다 넘어야 해요.',`<div class="n2"><p><b>90점</b>180점 만점의 합격선</p><p><b>19점</b>세 과목 각각의 최저점</p><p><b>105분</b>언어지식과 독해</p><p><b>50분</b>청해</p></div>`)};
const strip=()=>{idx();$('tday').href='#day-'+(view=='day'?day:today());$('tch').href='#ch-'+(view=='chap'?chn:cnext())};
// 글자 연습판
const pad=(c,extra='')=>`<section class="pad" id="pad"><svg id="bd" viewBox="0 0 109 109" aria-label="따라 쓰는 칸">${board()}</svg><div><p class="nm" id="nm">${ja(c)}${R[c]}</p><div class="row"><button class="btn on" data-say="${c}" id="cs">듣기</button><button class="btn" data-go="anim">획순 보기</button><button class="btn" data-go="undo">한 획 지우기</button><button class="btn" data-go="clear">모두 지우기</button></div><p class="sub" style="margin:12px 0 0">흐린 글자 위에 손가락이나 마우스로 써 보세요.</p>${extra}</div></section>`;
const setCh=c=>{ch=c;ink=[];$('bd').innerHTML=board();$('nm').innerHTML=ja(c)+R[c];$('cs').dataset.say=c;for(const x of document.querySelectorAll('[data-ch]'))x.setAttribute('aria-pressed',x.dataset.ch==c);anim();say(c)};
const ROWS=['あいうえお','かきくけこ','さしすせそ','たちつてと','なにぬねの','はひふへほ','まみむめも','や　ゆ　よ','らりるれろ','わ　　　を','ん'];
const kanaView=()=>{const f=set=='h'?c=>c:KATA,o=c=>set=='h'?KATA(c):c;const cell=c=>c=='　'?'<span></span>':`<button data-ch="${f(c)}" aria-pressed="${f(c)==ch}" aria-label="${f(c)} ${R[c]}"><span lang="ja">${f(c)}<i>${set=='h'?KATA(c):c}</i></span><b>${R[c]}</b></button>`;
 if(!STROKES[ch])ch=f('あ');if((set=='h')!=/[ぁ-ゖ]/.test(ch))ch=set=='h'?'あ':'ア';
 return `<div class="hd"><h2>일본어 글자표</h2></div><p class="lead">한국어의 가나다, 영어의 ABC에 해당하는 글자예요. 히라가나와 가타카나는 소리가 같고 모양만 달라요. 글자를 누르면 소리와 획순이 나와요.</p><div class="acts"><button class="btn ${set=='h'?'on':''}" data-set="h">히라가나</button><button class="btn ${set=='k'?'on':''}" data-set="k">가타카나</button><a class="btn" href="pdf/kana.pdf" download="일본어 글자표.pdf">글자표 PDF</a></div>`+pad(ch)
 +sec('기본 글자 46개',set=='h'?'큰 글자가 히라가나, 작은 글자가 가타카나예요.':'큰 글자가 가타카나, 작은 글자가 히라가나예요.',`<div class="kg">${ROWS.map(r=>[...r].map(cell).join('')).join('')}</div>`)
 +sec('탁음과 반탁음','점 두 개가 붙으면 소리가 탁해지고, 동그라미가 붙으면 ㅍ 소리가 나요.',`<div class="kg">${D10.tab.map(t=>[...t[1]].map(cell).join('')).join('')}</div>`)
 +sec('작은 ゃ ゅ ょ가 붙는 소리','두 글자를 합쳐 한 박자로 읽어요. 누르면 소리가 나요.',`<div class="kg yo">${YO.map(([a,k])=>a.split(' ').map((c,i)=>`<button data-say="${f(c)}"><span lang="ja">${f(c)}<i>${set=='h'?KATA(c):c}</i></span><b>${k.split(' ')[i]}</b></button>`).join('')).join('')}</div>`)
 +sec('작은 っ와 긴 소리','눌러서 듣고 길이 차이를 느껴 보세요.',list(D10.rule.map(r=>[r[1],r[1],r[2],r[0]+': '+r[3]])))
 +sec('헷갈리는 글자','나란히 두고 끝부분을 비교해 보세요.',`<div class="wd">${(set=='h'?['ぬめ','ねれわ','るろ','さちき','はほ','あお']:['シツ','ソン','クワ','アマ','ウワ','チテ']).map(p=>`<div class="tip" style="margin:0;text-align:center">${[...p].map(c=>`<button data-ch="${c}" aria-pressed="false" style="border:0;padding:4px 8px"><span lang="ja" style="font-size:30px">${c}</span><b>${R[c]}</b></button>`).join('')}</div>`).join('')}</div>`)};
// 하루 학습
const dayView=()=>{const o=DAYS[day-1],cs=chars(o);if(cs.length&&!cs.includes(ch))ch=cs[0];
 let h=`<div class="hd"><b>${day}일째</b><h2>${o.t}</h2></div><div class="acts"><button class="btn on" data-mk="${day}">이날 학습지 PDF 저장</button><button class="btn" data-fin="${day}" aria-pressed="${!!fin[day]}">${ok(day)?'완료했어요':'학습 완료로 표시'}</button>${day>1?`<a class="btn" href="#day-${day-1}">이전 날</a>`:''}${day<30?`<a class="btn" href="#day-${day+1}">다음 날</a>`:''}</div><p id="msg" role="status" class="sub" style="margin:8px 0 0"></p>`;
 if(cs.length)h+=`<p class="tip">${o.tip}</p>`+pad(ch,`<div class="ch">${cs.map(c=>`<button lang="ja" data-ch="${c}" aria-pressed="${c==ch}">${c}</button>`).join('')}</div>`);
 if(o.rule)h+=sec('작은 글자와 긴 소리','눌러서 듣고 길이 차이를 느껴 보세요.',list(o.rule.map(r=>[r[1],r[1],r[2],r[0]+': '+r[3]])));
 if(o.p)h+=sec('오늘의 한마디','세 번 듣고 세 번 따라 하세요.',list([o.p]));
 if(o.e)h+=sec('핵심 표현',o.goal+'. 듣고 바로 따라 말하세요.',list(o.e)+`<div class="pt" style="margin-top:14px">${ja(o.pat[0])}<p><b>${o.pat[1]}</b></p><p>${o.pat[2]}</p></div>`);
 if(o.w)h+=sec('단어','누르면 소리가 나요.',words(o.w));
 if(o.s)h+=sec('표지판 글자','쓰지 못해도 돼요. 모양과 뜻만 알아보면 충분해요.',words(o.s.map(s=>[s[0],s[0],s[1],s[2]]),'sg'));
 if(o.g)h+=sec('역할극','상대의 말을 듣고, 우리말을 보며 내 대사를 먼저 말해 보세요.','<div class="dg" id="talk"></div>');
 if(day==30)h+=`<p class="tip">배운 표현만으로 공항부터 관광지까지 열 가지 상황을 통과해 보세요. 고르기 전에 먼저 소리 내어 말하는 게 중요해요.</p>`;
 return h+sec('확인 퀴즈','매번 다른 순서로 나와요.','<div class="qz" id="quiz"></div>')};
// 교재
const chapView=()=>{const c=CB[chn],i=ROUTE.indexOf(chn),s=stepOf(chn),pv=ROUTE[i-1],nx=ROUTE[i+1];
 return `<p class="sub" style="margin:0 0 8px">${s+1}단계 ${STEPS[s].t} · ${c.l} · ${ROUTE.length}장 가운데 ${i+1}번째</p><div class="hd"><b>${cname(c)}</b><h2>${T(c.t)}</h2></div><div class="acts"><button class="btn on" data-bk="${chn}">이 장 PDF 저장</button><button class="btn" data-cfin="${chn}" aria-pressed="${!!cok(chn)}">${cok(chn)?'완료했어요':'학습 완료로 표시'}</button>${pv?`<a class="btn" href="#ch-${pv}">이전 장</a>`:''}${nx?`<a class="btn" href="#ch-${nx}">다음 장</a>`:''}</div><p id="msg" role="status" class="sub" style="margin:8px 0 0"></p><div class="opts"><label class="ck"><input type="checkbox" id="ofu" ${opt.fu?'checked':''}>한자 읽기 보이기</label><label class="ck"><input type="checkbox" id="ohg" ${opt.hg?'checked':''}>한글 발음 보이기</label></div><p class="tip"><b>목표</b> ${c.g}</p>`
 +sec('개념과 예문','예문은 듣고, 따라 말하고, 안 보고 말해 보세요.',chapterBlocks(c,{say:1}))
 +sec(`단어 ${c.w.length}개`,'누르면 소리가 나요. 외운 것은 단어장에서 표시하세요.',`<div class="wd">${c.w.map(w=>`<button data-say="${w[0]}">${ja(w[0])}${w[1]!=w[0]?`<small lang="ja" style="display:block">${w[1]}</small>`:''}<b class="hg">${w[3]}</b><small>${w[2]}</small></button>`).join('')}</div>`)
 +sec('연습 문제',`${c.q.length}문제 가운데 ${Math.ceil(c.q.length*.8)}개를 맞히면 완료돼요.`,'<div id="ex"></div>')
 +(i>0?sec('지난 장 단어 복습','한 장, 세 장, 일곱 장 전에 배운 단어예요. 뜻을 말한 뒤 눌러 확인하세요.','<div class="wd" id="rv"></div>'):'')};
const exer=()=>{const c=CB[chn],done1=Object.keys(ans).length,ok1=c.q.filter((q,i)=>ans[i]===q[2]).length;$('ex').innerHTML=c.q.map((q,i)=>`<div class="exq"><p><b>${i+1}.</b> ${T(q[0])}</p><div class="op">${q[1].map((o,j)=>`<button data-ex="${i}" data-j="${j}" ${i in ans?'disabled':''} class="${i in ans?(j===q[2]?'r':j===ans[i]?'w':''):''}">${T(o)}</button>`).join('')}</div>${i in ans?`<p class="exp">${ans[i]===q[2]?'맞았어요. ':'아쉬워요. '}${T(q[3])}</p>`:''}</div>`).join('')+(done1==c.q.length?`<div class="qz"><p style="margin:0 0 12px"><b>${ok1} / ${c.q.length}</b> ${ok1>=c.q.length*.8?'이 장을 완료했어요.':'틀린 곳의 개념을 다시 보고 한 번 더 풀어 보세요.'}</p><div class="row"><button class="btn" data-go="exre">다시 풀기</button>${ROUTE[ROUTE.indexOf(chn)+1]?`<a class="btn on" href="#ch-${ROUTE[ROUTE.indexOf(chn)+1]}">다음 장</a>`:''}</div></div>`:'')};
const review=()=>{if(!$('rv'))return;const i=ROUTE.indexOf(chn);if(!rev){const p=[1,3,7].filter(k=>i-k>=0).map(k=>CB[ROUTE[i-k]].w);rev=[];p.forEach((w,k)=>rev.push(...sh(w).slice(0,p.length==1?6:p.length==2?3:2)));rev=rev.map(w=>[w,0])}$('rv').innerHTML=rev.map(([w,o],k)=>`<button data-rv="${k}">${ja(w[0])}${o?`<b>${w[1]}</b><small>${w[2]}</small>`:'<small>뜻 보기</small>'}</button>`).join('')};
// 단어장
// [묶음, 가나, 표기, 발음, 뜻]. 묶음은 단계 번호, 30일 과정은 'd', 내 단어는 'my'
const GR=[...STEPS.map((s,i)=>[i,`${i+1}단계 ${s.t}`]),['d','30일 여행에만 나온 단어']],WS=[];
{const seen=new Set(),add=(g,k,j,p,m)=>{const id=k+'|'+j;if(!seen.has(id)){seen.add(id);WS.push([g,k,j,p,m])}};ROUTE.forEach(n=>CB[n].w.forEach(w=>add(stepOf(n),w[1],w[0],w[3],w[2])));VOC.forEach(w=>{if(!WS.some(x=>x[1]==w[1]&&(x[2]==w[2]||w[1]==w[2]||x[1]==x[2])))add('d',...w.slice(1))})}
const wid=w=>w[1]+'|'+w[2],kn=w=>know[wid(w)]??know[w[1]],all=()=>[...mine.map(m=>['my',m[0],m[0],m[1],m[2]]),...WS];let vmax=120;
const vsel=()=>{const t=vf.t.trim().toLowerCase(),g=vf.d;return all().filter(w=>(!t||w.slice(1).join(' ').toLowerCase().includes(t))&&(g===''||String(w[0])===g)&&(!vf.k||(vf.k=='y')==!!kn(w)))};
const wordsView=()=>`<div class="hd"><h2>단어장</h2></div><p class="lead" id="vn"></p><div class="tools"><input id="vt" type="search" placeholder="일본어, 발음, 뜻으로 찾기" aria-label="단어 찾기" value="${esc(vf.t)}"><select id="vd" aria-label="단계"><option value="">모든 단계</option><option value="my">내가 추가한 단어</option>${GR.map(g=>`<option value="${g[0]}">${g[1]}</option>`).join('')}</select><select id="vk" aria-label="외운 상태"><option value="">외운 것과 못 외운 것</option><option value="n">못 외운 것만</option><option value="y">외운 것만</option></select></div><div class="opts"><label class="ck"><input type="checkbox" id="vj" ${vf.hj?'checked':''}>일본어 가리기</label><label class="ck"><input type="checkbox" id="vm" ${vf.hm?'checked':''}>뜻 가리기</label><button class="btn" data-go="deck">카드로 외우기</button><a class="btn" href="pdf/book-words.pdf" download="일본어 단어장.pdf">단어장 PDF</a></div><div id="deck"></div><div id="vl"></div>`+sec('내 단어 추가','새로 알게 된 말을 넣어 두세요.','<form id="add"><input type="text" id="a1" placeholder="일본어" aria-label="일본어" required><input type="text" id="a2" placeholder="발음" aria-label="발음"><input type="text" id="a3" placeholder="뜻" aria-label="뜻" required><button class="btn on">추가</button></form>');
const vlist=()=>{const a=vsel(),A=all();$('vn').textContent=`모두 ${A.length.toLocaleString()}개 가운데 ${A.filter(kn).length.toLocaleString()}개를 외웠어요. 지금 ${a.length.toLocaleString()}개를 보고 있어요.`;
 const row=w=>`<div class="vr ${w[0]=='my'||w[0]=='d'?'ta':scl(w[0])} ${kn(w)?'know':''}"><input type="checkbox" data-know="${esc(wid(w))}" ${kn(w)?'checked':''} aria-label="${esc(w[2])} 외움"><div class="t ${vf.hj?'hide':''}">${ja(esc(w[2]))}${w[2]!=w[1]?`<small lang="ja">${esc(w[1])}</small>`:''}</div><div class="t m ${vf.hm?'hide':''}"><b>${esc(w[3])}</b>${esc(w[4])}</div><div class="row"><button class="btn" data-say="${esc(w[2])}">듣기</button>${w[0]=='my'?`<button class="btn" data-del="${esc(w[1])}">삭제</button>`:''}</div></div>`;
 const sl=a.slice(0,vmax),gs=[['my','내가 추가한 단어'],...GR].map(g=>[g,sl.filter(w=>w[0]===g[0])]).filter(x=>x[1].length);
 $('vl').innerHTML=(gs.map(([g,l])=>`<div style="margin-top:28px"><h3>${g[1]}</h3>${l.map(row).join('')}</div>`).join('')||'<p style="margin-top:24px">맞는 단어가 없어요. 찾는 말이나 조건을 바꿔 보세요.</p>')+(a.length>vmax?`<button class="btn on" data-go="more" style="margin-top:16px">더 보기 (${(a.length-vmax).toLocaleString()}개 남음)</button>`:'')};
const card=()=>{const b=$('deck');if(!deck){b.innerHTML='';return}if(deck.i>=deck.l.length){b.innerHTML=`<div class="card"><span>${deck.l.length}장을 모두 봤어요.</span></div><div class="row"><button class="btn on" data-go="deck">다시 하기</button><button class="btn" data-go="undeck">닫기</button></div>`;return}
 const w=deck.l[deck.i];b.innerHTML=`<button class="card" data-go="flip">${ja(esc(w[2]))}${deck.o?`${w[2]!=w[1]?`<small lang="ja">${esc(w[1])}</small>`:''}<b>${esc(w[3])}</b><span>${esc(w[4])}</span>`:'<b>눌러서 뜻 보기</b>'}</button><div class="row"><button class="btn on" data-go="yes">외웠어요</button><button class="btn" data-go="no">다음에 또</button><button class="btn" data-say="${esc(w[2])}">듣기</button><button class="btn" data-go="undeck">닫기</button><span style="align-self:center">${deck.i+1} / ${deck.l.length}</span></div>`};
// 회화집
const bookView=()=>`<div class="hd"><h2>여행 회화집</h2></div><p class="lead">상황을 떠올리며 찾아보세요. 말이 안 나오면 크게 띄워 보여 주세요.</p><input id="find" type="search" placeholder="예: 화장실, 계산, 전철" aria-label="표현 찾기" style="margin-top:16px" value="${esc(find)}"><div id="res"></div>`;
const res=()=>{const f=find.trim().toLowerCase();$('res').innerHTML=C.map(o=>[o,o.e.filter(e=>!f||(o.t+e.join(' ')).toLowerCase().includes(f))]).filter(x=>x[1].length).map(([o,a])=>`<section id="b${o.d}" style="margin-top:28px"><h3>${o.t}</h3><div class="ls">${a.map(e=>`<div><div>${ja(e[1],'jp')}<p><b>${e[2]}</b>${e[3]}</p></div><div class="play"><button class="btn on" data-say="${e[1]}">듣기</button><button class="btn" data-big="${e[1]}" data-ko="${e[3]}">크게</button></div></div>`).join('')}</div></section>`).join('')||'<p style="margin-top:24px">찾는 표현이 없어요. 더 짧은 낱말로 찾아보세요.</p>'};
// PDF
const pdfView=()=>{const n=cnext(),c=CB[n],t=today(),op=s=>DAYS.map(o=>`<option value="${o.d}" ${o.d==s?'selected':''}>${o.d}일째</option>`).join('');
 return `<div class="hd"><h2>PDF 저장</h2></div><section class="box" id="p0" style="margin-top:18px"><h3>오늘 분량 만들기</h3><p>다음에 할 장은 ${cname(c)} ${T(c.t)}예요. 개념, 따라 쓰기, 단어, 연습 문제가 들어가요.</p><label class="ck"><input type="checkbox" id="pa" checked>정답도 넣기</label><div class="acts"><button class="btn on" data-bk="${n}">오늘 분량 PDF 저장</button><a class="btn" href="#ch-${n}">화면으로 공부하기</a></div></section><p id="msg" role="status" class="sub" style="margin:10px 0 0"></p>
 <div class="two"><section class="box" id="p1" style="margin:0"><h3>교재 전체 저장</h3><p>105장과 정답을 모두 담은 파일이에요. 쪽 옆 색인과 책갈피로 원하는 단계로 바로 넘어가요.</p><a class="btn on" href="pdf/book.pdf" download="일본어 교재 전체.pdf">전체 PDF 저장</a></section>
 <section class="box" id="p2" style="margin:0"><h3>단계별로 묶기</h3><p>한 단계의 장을 모두 묶어요. 정답은 맨 뒤에 모아 넣어요.</p><div class="rg"><select id="r0" aria-label="단계">${STEPS.map((s,i)=>`<option value="${i}" ${i==stepOf(n)?'selected':''}>${i+1}단계 ${s.t}</option>`).join('')}</select></div><button class="btn on" data-go="step">묶어서 PDF 저장</button></section></div>`
 +`<section id="p3"><h3>글자표와 단어장</h3><div class="acts"><a class="btn" href="pdf/kana.pdf" download="일본어 글자표.pdf">글자표 PDF</a><a class="btn" href="pdf/book-words.pdf" download="일본어 단어장.pdf">교재 단어장 PDF</a></div></section>
 <section id="p5"><h3>30일 여행 학습지</h3><p class="sub">여행이 급할 때 쓰는 짧은 과정이에요. 다음 차례는 ${t}일째예요.</p><div class="acts"><button class="btn on" data-mk="${t}">${t}일째 PDF 저장</button><a class="btn" href="pdf/all.pdf" download="30일 여행 일본어 학습지.pdf">30일 전체 PDF</a><a class="btn" href="pdf/words.pdf" download="여행 일본어 단어장.pdf">여행 단어장 PDF</a></div><div class="rg" style="margin-top:14px"><select id="r1" aria-label="시작하는 날">${op(t)}</select>부터<select id="r2" aria-label="끝나는 날">${op(Math.min(30,t+6))}</select>까지<button class="btn" data-go="range">묶어서 PDF 저장</button></div></section>`
 +`<section id="p4"><h3>장별로 열기</h3><p class="sub">정답이 함께 들어 있어요.</p>${STEPS.map((s,i)=>`<h4 class="${scl(i)}" style="color:var(--c);margin:18px 0 4px">${i+1}단계 ${s.t}</h4><div class="dl">${s.c.map(n=>`<a class="${scl(i)}" href="pdf/ch-${pad3(n)}.pdf" target="_blank" rel="noopener"><b style="width:auto;font-size:15px">${cname(CB[n])}</b><span>${T(CB[n].t)}</span></a>`).join('')}</div>`).join('')}</section>`};
const lib=()=>window.PDFLib?Promise.resolve():new Promise((y,n)=>{const s=document.createElement('script');s.src='vendor/pdf-lib.min.js';s.onload=y;s.onerror=n;document.head.append(s)});
const pack=async(items,an,name,btn)=>{const m=$('msg');btn.disabled=true;m.textContent='PDF를 만드는 중이에요.';try{await lib();const o=await PDFLib.PDFDocument.create(),key=[];let k=0;
  for(const [url,main] of items){const r=await fetch(url);if(!r.ok)throw 0;const s=await PDFLib.PDFDocument.load(await r.arrayBuffer()),p=await o.copyPages(s,s.getPageIndices());p.forEach((x,i)=>{x.node.delete(PDFLib.PDFName.of('Annots'));i<main?o.addPage(x):key.push(x)});if(items.length>1)m.textContent=`PDF를 만드는 중이에요. ${++k} / ${items.length}`}
  if(an)key.forEach(x=>o.addPage(x));o.setTitle(name);
  const u=URL.createObjectURL(new Blob([await o.save()],{type:'application/pdf'})),a=document.createElement('a');a.href=u;a.download=name+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);m.textContent=`“${name}.pdf” 저장을 시작했어요.`}
 catch(e){m.innerHTML=`PDF를 만들지 못했어요. 인터넷 연결을 확인하거나 ${items.map(([u])=>`<a href="${u}" target="_blank" rel="noopener">${u.slice(4,-4)}</a>`).join(', ')} 파일을 직접 열어 주세요.`}btn.disabled=false};
const make=(ds,an,btn)=>pack(ds.map(d=>[`pdf/day-${pad2(d)}.pdf`,2]),an,ds.length>1?`여행 일본어 ${ds[0]}-${ds[ds.length-1]}일째`:`여행 일본어 ${ds[0]}일째`,btn);
let pgs=null;const makeCh=async(ns,an,name,btn)=>{btn.disabled=true;try{pgs=pgs||await(await fetch('pdf/pages.json')).json()}catch(e){}pack(ns.map(n=>[`pdf/ch-${pad3(n)}.pdf`,pgs?pgs[n][0]:99]),an,name,btn)};
// 옆 목차
const idx=()=>{const go=(id,t,c='')=>`<button class="${c}" data-to="${id}">${t}</button>`,secs=c=>[...$('view').querySelectorAll('section[id]')].filter(s=>s.querySelector('h3')).map(s=>go(s.id,s.querySelector('h3').textContent,c)).join('');let h='';
 if(view=='day')for(const [t,a,z] of [['히라가나',1,10],['가타카나',11,14],['여행 회화',15,30]])h+=`<div class="${cls(a)}"><h2>${t}</h2>${DAYS.slice(a-1,z).map(o=>`<a href="#day-${o.d}" class="${ok(o.d)?'ok':''}" ${o.d==day?'aria-current="page"':''}><b>${o.d}</b>${o.t}</a>${o.d==day?(chars(o).length?go('pad','따라 쓰기','sub'):'')+secs('sub'):''}`).join('')}</div>`;
 else if(view=='chap'||view=='home')h+=STEPS.map((s,i)=>`<details class="${scl(i)}" data-pt="${i}"><summary>${i+1}단계 ${s.t}<small>${s.c.filter(cok).length}/${s.c.length}</small></summary>${s.c.map(n=>`<a href="#ch-${n}" class="${cok(n)?'ok':''}" ${n==chn&&view=='chap'?'aria-current="page"':''}><b class="cn">${n>97?'+'+(n-97):n}</b><span>${T(CB[n].t)}</span></a>`+(n==chn&&view=='chap'?secs('sub'):'')).join('')}</details>`).join('');
 else if(view=='words')h=`<h2>단어장</h2>`+[['','모든 단계'],['my','내가 추가한 단어'],...GR].map(g=>`<button data-gr="${g[0]}" ${String(g[0])===vf.d?'aria-current="true"':''}>${g[1]}</button>`).join('');
 else h=`<h2>${{kana:'글자표',words:'단어장',book:'표현 찾기',pdf:'문제집',n2:'JLPT N2'}[view]}</h2>${view=='kana'?go('pad','듣고 따라 쓰기'):''}${secs('')}`;
 LAN_SIDE($('idx'),h,view=='chap'?chn:'')};
const homeView=()=>{const c=CB[cnext()];return LAN_START({sub:'하루에 한 장. 읽고, 따라 쓰고, 문제를 풀어요.',items:[{n:c.n>97?'+'+(c.n-97):c.n,t:T(c.t),h:'#ch-'+c.n,d:cok(c.n)}],parts:STEPS.map((s,i)=>({t:`${i+1}단계 ${s.t} (${s.k})`,d:s.c.filter(cok).length,n:s.c.length,h:'#ch-'+(s.c.find(n=>!cok(n))||s.c[0])})),tip:'<b>일본어가 처음이라면</b><p>먼저 <a href="#kana">글자표</a>를 보세요. 급하게 여행을 간다면 <a href="#today">여행 30일</a>부터 하세요.</p>'})};
const menu=o=>{$('idx').classList.toggle('open',o);$('menu').setAttribute('aria-expanded',o)};
const after={home(){},chap(){exer();review()},kana(){anim()},day(){quiz();talk();if(chars(DAYS[day-1]).length)anim()},words(){$('vd').value=vf.d;$('vk').value=vf.k;vlist();card()},book:()=>res(),pdf(){},n2(){}};
const render=()=>{sn=0;document.body.className=view=='chap'?scl(stepOf(chn)):view=='day'?cls(day):view=='kana'?(set=='h'?'hi':'kt'):view=='pdf'?'hi':'ta';document.body.classList.toggle('nofu',!opt.fu);document.body.classList.toggle('nohg',!opt.hg);$('view').innerHTML={home:homeView,chap:chapView,kana:kanaView,day:dayView,words:wordsView,book:bookView,pdf:pdfView,n2:road}[view]();after[view]();strip();
 const n={home:0,chap:1,pdf:2,words:3,book:4,kana:5,day:6,n2:7}[view];[...$('tabs').children].forEach((a,i)=>{if(i==n){a.setAttribute('aria-current','page');$('tabs').scrollLeft=a.offsetLeft-40}else a.removeAttribute('aria-current')});
 const c=$('idx').querySelector('[aria-current]');if(c&&(view=='day'||view=='chap'))$('idx').scrollTop=c.offsetTop-120};
const route=()=>{const h=location.hash.slice(1),m=/^day-(\d+)$/.exec(h);const mc=/^ch-(\d+)$/.exec(h);deck=null;if(syn)syn.cancel();if(mc&&CB[mc[1]]){view='chap';if(+mc[1]!=chn){ans={};rev=null}chn=+mc[1]}else if(h=='next'){view='chap';chn=cnext();ans={};rev=null}else if(m&&DAYS[m[1]-1]){view='day';if(+m[1]!=day){q=null;shown={}}day=+m[1]}else if(h=='today'){view='day';day=today();q=null;shown={}}else view={words:'words',phrases:'book',pdf:'pdf',n2:'n2',kana:'kana'}[h]||'home';ink=[];render()};
addEventListener('hashchange',()=>{menu(false);route();scrollTo(0,0)});
const close=()=>{$('big').hidden=true;menu(false)};
document.addEventListener('click',e=>{const hid=e.target.closest('.hide');if(hid){hid.classList.remove('hide');return}
 if($('idx').classList.contains('open')&&!e.target.closest('#idx,#menu')){menu(false);return}
 const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(b.id=='menu')menu(!$('idx').classList.contains('open'));
 else if(d.to){menu(false);const t=$(d.to);if(t)t.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'})}
 else if(d.say)say(d.say,d.slow);
 else if(d.all)sayAll(JSON.parse(d.all));else if(d.stop)syn?.cancel();
 else if(d.tog){const x=b.closest('.tx');x.classList.toggle('show');b.textContent=x.classList.contains('show')?(d.tog=='sc'?'대본 숨기기':'해석 숨기기'):(d.tog=='sc'?'대본 보기':'해석 보기')}
 else if(d.ex){ans[d.ex]=+d.j;const c=CB[chn];if(Object.keys(ans).length==c.q.length){cs[chn]=Math.max(cs[chn]||0,Math.round(c.q.filter((q,i)=>ans[i]===q[2]).length/c.q.length*100));keep('cscore',cs);strip();const f=document.querySelector('[data-cfin]');if(cok(chn))f.textContent='완료했어요'}exer();$('ex').querySelectorAll('.exq')[d.ex].querySelector('.exp').scrollIntoView({block:'nearest'})}
 else if(d.go=='exre'){ans={};exer();$('ex').scrollIntoView()}
 else if(d.rv){rev[d.rv][1]^=1;review();if(rev[d.rv][1])say(rev[d.rv][0][0])}
 else if(d.cfin){if(cok(chn)){delete cfin[chn];if(cs[chn]>=80)delete cs[chn]}else cfin[chn]=1;keep('cfin',cfin);keep('cscore',cs);b.textContent=cok(chn)?'완료했어요':'학습 완료로 표시';b.setAttribute('aria-pressed',!!cok(chn));strip()}
 else if(d.bk){const p=$('pa');makeCh([+d.bk],p?p.checked:true,`일본어 교재 ${cname(CB[d.bk])}`,b)}
 else if(d.go=='step'){const i=+$('r0').value;makeCh(STEPS[i].c,$('pa').checked,`일본어 교재 ${i+1}단계 ${STEPS[i].t}`,b)}
 else if(d.go=='more'){vmax+=300;vlist()}
 else if('gr' in d){vf.d=d.gr;vmax=120;deck=null;$('vd').value=vf.d;card();vlist();strip();menu(false);scrollTo(0,0)}
 else if(d.set){set=d.set;ink=[];render()}
 else if(d.ch){setCh(d.ch);const r=$('pad').getBoundingClientRect();if(r.bottom<180)$('pad').scrollIntoView()}
 else if(d.mk){const a=$('pa');make([+d.mk],a?a.checked:true,b)}
 else if(d.fin){if(ok(day)){delete fin[day];if(done[day]>=80)delete done[day]}else fin[day]=1;keep('fin',fin);save();b.textContent=ok(day)?'완료했어요':'학습 완료로 표시';b.setAttribute('aria-pressed',!!ok(day));strip()}
 else if(d.del){mine=mine.filter(m=>m[0]!=d.del);keep('mine',mine);vlist();strip()}
 else if(d.show){shown[d.show]=1;talk();say(DAYS[day-1].g[d.show][2])}
 else if(d.big){$('big').innerHTML=`${ja(d.big)}<p>${d.ko}</p><div class="row"><button class="btn on" data-say="${d.big}">듣기</button><button class="btn" data-go="close" id="cl">닫기</button></div>`;$('big').hidden=false;$('cl').focus()}
 else if(d.op){const x=q.l[q.i];q.p=+d.op;if(x.op[q.p]==x.a)q.n++;else q.bad.push(x.x);say(x.s);quiz();$('quiz').querySelector('[data-go=next]').focus({preventScroll:true})}
 else if(d.go=='range'){let a=+$('r1').value,z=+$('r2').value;if(a>z)[a,z]=[z,a];make(Array.from({length:z-a+1},(_,i)=>a+i),$('pa').checked,b)}
 else if(d.go=='start'){q={l:pool(DAYS[day-1]),i:0,n:0,p:null,bad:[]};quiz();if(q.l[0].L)say(q.l[0].s)}
 else if(d.go=='next'){q.i++;q.p=null;if(q.i>=q.l.length){done[day]=Math.max(done[day]||0,q.n*10);save();strip()}quiz();const x=q.l[q.i];if(x&&x.L)say(x.s)}
 else if(d.go=='deck'){const l=vsel(),n=l.filter(w=>!kn(w));deck={l:sh(n.length?n:l),i:0,o:0};card()}
 else if(d.go=='undeck'){deck=null;card()}else if(d.go=='flip'){deck.o=!deck.o;card();if(deck.o)say(deck.l[deck.i][2])}
 else if(d.go=='yes'||d.go=='no'){if(d.go=='yes'){know[wid(deck.l[deck.i])]=1;keep('know',know);vlist()}deck.i++;deck.o=0;card()}
 else if(d.go=='anim')anim();else if(d.go=='undo'){ink.pop();redraw()}else if(d.go=='clear'){ink=[];redraw();$('an').innerHTML=''}else if(d.go=='close')close()});
addEventListener('keydown',e=>{if(e.key=='Escape')close()});
document.addEventListener('input',e=>{const t=e.target;if(t.id=='find'){find=t.value;res();strip()}else if(t.id=='vt'){vf.t=t.value;vmax=120;vlist()}});
document.addEventListener('change',e=>{const t=e.target;if(t.dataset.know){know[t.dataset.know]=t.checked?1:0;keep('know',know);vlist();return}
 const k={vd:'d',vk:'k'}[t.id];if(t.id=='ofu'||t.id=='ohg'){opt[t.id=='ofu'?'fu':'hg']=t.checked;keep('opt',opt);document.body.classList.toggle('nofu',!opt.fu);document.body.classList.toggle('nohg',!opt.hg);return}if(k){vf[k]=t.value;vmax=120;deck=null;card();vlist();strip()}if(t.id=='vj'){vf.hj=t.checked;vlist()}if(t.id=='vm'){vf.hm=t.checked;vlist()}});
document.addEventListener('submit',e=>{e.preventDefault();const v=['a1','a2','a3'].map(i=>$(i).value.trim());if(!v[0]||!v[2])return;mine=[v,...mine.filter(m=>m[0]!=v[0])];keep('mine',mine);e.target.reset();vlist();strip();$('a1').focus()});
const redraw=()=>{$('me').innerHTML=ink.map(p=>`<polyline class="me" points="${p}"/>`).join('')};
let pen=0;const pt=e=>{const r=$('bd').getBoundingClientRect();return ((e.clientX-r.left)/r.width*109).toFixed(1)+','+((e.clientY-r.top)/r.height*109).toFixed(1)};
document.addEventListener('pointerdown',e=>{if(!e.target.closest('#bd'))return;if(!ink.length)$('an').innerHTML='';pen=1;ink.push(pt(e));redraw()});
document.addEventListener('pointermove',e=>{if(pen){ink[ink.length-1]+=' '+pt(e);redraw()}});
for(const n of['pointerup','pointercancel'])addEventListener(n,()=>pen=0);
route();
}
