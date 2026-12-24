{
const $=i=>document.getElementById(i),KEY='lan-es-v1';
const K=COURSE,S={day:1,tab:'today',step:'w',sec:'d1',done:{},star:[],mine:[],cid:'1-1',cstep:'l',cdone:{},path:'rec',wsrc:'c',wp:1};
try{const j=JSON.parse(localStorage.getItem(KEY));if(j){S.done=j.done||{};S.star=j.star||[];S.mine=j.mine||[];S.cdone=j.cdone||{};S.path=j.path==='toc'?'toc':'rec'}}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify({done:S.done,star:S.star,mine:S.mine,cdone:S.cdone,path:S.path}))}catch(e){}};
const today=()=>(DAYS.find(d=>!S.done[d.n])||DAYS[0]).n;S.day=today();S.sec='d'+S.day;
const cnext=()=>K.path(S.path).find(s=>!S.cdone[s.id])||K.secs[0];S.cid=cnext().id;
let hide='',Q=null,q='',wf='all',fc=null;
const esc=s=>String(s).replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
const pad=n=>String(n).padStart(2,'0'),wk=n=>Math.ceil(n/7),dayPdf=n=>`href="pdf/day-${pad(n)}.pdf" download="스페인어 ${n}일.pdf"`;

/* 소리: 기기의 스페인어 음성 */
const IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 5V4L8 9H4z"/><path d="M16 8a5 5 0 0 1 0 8" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';
const say=t=>`<button class="sp" data-say="${esc(t)}" aria-label="듣기: ${esc(t)}">${IC}</button>`,slow=t=>`<button class="sl" data-say="${esc(t)}" data-slow="1" aria-label="천천히 듣기: ${esc(t)}">천천히</button>`;
const syn=window.speechSynthesis;if(syn)syn.getVoices();
function speak(t,r=.9){$('av').textContent='';return new Promise((ok,no)=>{const vs=syn?syn.getVoices():[],v=vs.find(v=>/^es/i.test(v.lang)&&/google|natural|premium|enhanced/i.test(v.name))||vs.find(v=>/^es/i.test(v.lang));
 if(!syn||(vs.length&&!v)){$('av').textContent='이 기기에 스페인어 음성이 없어요. 기기 설정의 음성(텍스트 음성 변환)에서 스페인어를 추가하거나 크롬으로 열어 보세요.';return no()}
 syn.cancel();const u=new SpeechSynthesisUtterance(t);u.lang=v?v.lang:'es-ES';if(v)u.voice=v;u.rate=r;u.onend=ok;u.onerror=no;syn.speak(u)})}

/* 머리와 목차 */
const COL=[['#1d4fa3','#f4b62c','#c8441f'],['#c8441f','#1d4fa3','#f4b62c'],['#0c7a78','#f4b62c','#1d4fa3'],['#e0951a','#c8441f','#0c7a78'],['#6b3fa0','#f4b62c','#1d4fa3'],['#a3264f','#f4b62c','#0c7a78'],['#23407c','#c8441f','#f4b62c'],['#3f6b1f','#f4b62c','#c8441f']];
const tile=w=>{const[a,b,c]=COL[w];return `<svg viewBox="-26 -26 52 52" aria-hidden="true"><path fill="#fff" d="M-26-26h52v52h-52z"/>${[0,90,180,270].map(r=>`<g transform="rotate(${r})"><path d="M0 0C9-7 9-17 0-24C-9-17-9-7 0 0Z" fill="${a}"/><path d="M26-26V-13A13 13 0 0 1 13-26Z" fill="${c}"/><path d="M4-4C10-6 15-11 16-16C11-15 6-10 4-4Z" fill="${b}"/></g>`).join('')}</svg>`};
const TABS=[['today','오늘 공부'],['course','강의'],['book','문제집'],['words','단어장'],['find','표현 찾기'],['abc','알파벳'],['study','여행 28일'],['dele','DELE B1']];
function chrome(){
 const t=cnext(),c=K.secs.filter(x=>S.cdone[x.id]).length,full=h=>h.s.every(x=>S.cdone[x.id]);
 $('wall').innerHTML=K.chaps.map(h=>full(h)?tile(h.p.no-1):'<i></i>').join('');
 $('cnt').textContent=c===K.secs.length?`${c}과를 모두 마쳤어요!`:`오늘 할 분량은 ${t.id} ${t.t}. ${K.secs.length}과 중 ${c}과를 끝냈어요.`;
 $('tabs').innerHTML=TABS.map(x=>`<button data-go="${x[0]}" ${S.tab===x[0]?'aria-current="page"':''}>${x[1]}</button>`).join('');
 const has=['today','study','book','words','course'].includes(S.tab);$('body').classList.toggle('wide',!has);$('side').hidden=!has;if(!has)return;
 if(S.tab==='today'||S.tab==='course'||(S.tab==='words'&&S.wsrc==='c'))return cside();
 const cur=S.tab==='book'?S.sec:S.tab==='study'?'d'+S.day:'';
 const lk=(id,ic,tx)=>`<a href="#${S.tab}-${id}" class="${id===cur?'on':''}" ${id===cur?'aria-current="true"':''}>${ic}<span>${tx}</span></a>`;
 const extra=l=>S.tab==='book'?l.map(id=>BOOK.sections.find(s=>s.id===id)).map(s=>lk(s.id,`<i>${s.start}</i>`,s.t)).join(''):'';
 const y=$('side').scrollTop,open=innerWidth>820;
 LAN_SIDE($('side'),`<details ${open?'open':''}><summary>목차에서 고르기</summary><nav aria-label="목차">${extra(['cover','guide','alpha','sound'])}${S.tab==='words'&&S.mine.length?lk('mine','<i>＋</i>','내가 추가한 단어'):''}${WEEKS.map((w,i)=>`<details data-pt="w${i}"><summary>${i+1}주 ${w.t}</summary>`+DAYS.slice(i*7,i*7+7).filter(d=>S.tab!=='words'||!d.test).map(d=>lk('d'+d.n,S.done[d.n]?tile(i):`<i>${d.n}</i>`,S.done[d.n]?`${d.n}일 ${d.t}`:d.t)).join('')+'</details>').join('')}${S.tab==='book'?'<h3>뒤쪽</h3>':''}${extra(['ans','words','card'])}</nav></details>`,cur);
 $('side').scrollTop=y;
}
function cside(){const w=S.tab==='words',cur=K.get(S.cid),open=innerWidth>820,y=$('side').scrollTop,ps=w?K.parts:K.PATH[S.path].map(n=>K.parts[n-1]);
 LAN_SIDE($('side'),`<details ${open?'open':''}><summary>목차에서 고르기</summary><nav aria-label="목차">${w?'':`<label style="font-size:14px">순서 <select id="path" style="width:100%"><option value="rec">추천 (시험 먼저)</option><option value="toc" ${S.path==='toc'?'selected':''}>목차 순서</option></select></label>`}${ps.map(p=>`<details data-pt="p${p.no}"><summary>${p.no}부 ${p.t}</summary>`+p.ch.map(c=>{const on=S.tab==='course'&&c===cur.c,f=c.s.every(s=>S.cdone[s.id]);return`<a href="#${w?'words-c'+c.no:'course-'+c.s[0].id}" ${on?'style="font-weight:700"':''}>${f?tile(p.no-1):`<i>${c.no}</i>`}<span>${c.t}</span></a>`+(on?c.s.map(s=>`<a href="#course-${s.id}" class="sub ${s===cur?'on':''}" ${s===cur?'aria-current="true"':''}><span>${s.id} ${s.t}${S.cdone[s.id]?' ✓':''}</span></a>`).join(''):'')}).join('')+'</details>').join('')}</nav></details>`,S.tab==='course'?cur.id:'');
 const o=$('side').querySelector('.on');if(open){$('side').scrollTop=y;if(o){const q=o.offsetTop-$('side').offsetTop;if(q<y||q>y+$('side').clientHeight-60)$('side').scrollTop=Math.max(0,q-160)}}}
const row=(x,o={})=>`<div class="row">${say(x[0])}${slow(x[0])}<div class="k"><b lang="es">${esc(x[0])}</b><small>${esc(x[1]||'')}</small></div><div class="ko"><span>${esc(x[2])}</span></div>${o.star?`<button class="st1" data-star="${esc(x[0])}" aria-pressed="${S.star.includes(x[0])}" aria-label="별표: ${esc(x[0])}">${S.star.includes(x[0])?'★':'☆'}</button>`:''}${o.del!==undefined?`<button data-del="${o.del}" aria-label="삭제: ${esc(x[0])}">삭제</button>`:''}</div>`;
const hideBtns=()=>`<button data-hide="hk" aria-pressed="${hide==='hk'}">뜻 가리기</button><button data-hide="he" aria-pressed="${hide==='he'}">스페인어 가리기</button>`;

const nrm=t=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC').replace(/[¿?¡!.,…:«»]/g,'').replace(/\s+/g,' ').trim();
const VIEW={
today(){const t=cnext();return LAN_START({sub:'하루에 한 과. 배우고, 연습하고, 학습지까지 풀어요.',items:[{n:t.id,t:t.t,s:t.c.no+'장 '+t.c.t,h:'#course-'+t.id,d:S.cdone[t.id]}],parts:K.PATH[S.path].map(n=>K.parts[n-1]).map(p=>{const L=p.ch.flatMap(c=>c.s),d=L.filter(s=>S.cdone[s.id]);return{t:`${p.no}부 ${p.t}`,d:d.length,n:L.length,h:'#course-'+(L.find(s=>!S.cdone[s.id])||L[0]).id}}),tip:'<b>스페인어가 처음이라면</b><p>먼저 <a href="#abc">알파벳</a>을 보세요. 급하게 여행을 간다면 <a href="#study-d1">여행 28일</a>부터 하세요.</p>'})},
course(){const s=K.get(S.cid),P=K.path(S.path),i=P.indexOf(s),st=[['l','배우기'],['p','연습하기'],['s','학습지 보기']];
 let h=`<div class="hd"><div><p>${s.c.p.no}부 ${s.c.p.t} · 수준 ${s.c.p.l}</p><h2>${s.id} ${s.t}</h2><p>${s.c.no}장 ${s.c.t}</p></div><div class="acts"><button data-cpdf="${s.id}">이 과 PDF 저장</button><a class="btn" href="pdf/ch-${pad(s.c.no)}.pdf" download="스페인어 ${s.c.no}장.pdf">${s.c.no}장 PDF 저장</a></div></div><div class="tabs" style="margin-bottom:16px">${st.map(x=>`<button data-cstep="${x[0]}" aria-pressed="${S.cstep===x[0]}">${x[1]}</button>`).join('')}</div>`;
 if(S.cstep==='l'){h+=`<p class="pt">${s.p}</p>`+(s.T.length?`<div class="scroll"><table class="gt">${s.T.map((r,i)=>`<tr>${r.map(c=>i?`<td>${c}</td>`:`<th>${c}</th>`).join('')}</tr>`).join('')}</table></div>`:'')+
  s.R.map((r,i)=>`<section class="rd"><h3>${r.k}: ${r.t}</h3><div class="tabs" style="margin:10px 0"><button data-read="${i}">글 전체 듣기</button><button data-read="${i}" data-slow="1">천천히 듣기</button></div>${r.k==='듣기'?`<details><summary>먼저 두 번 듣고, 그다음 대본 보기</summary>`:''}<div lang="es">${r.x.map(x=>`<p>${x}</p>`).join('')}</div>${r.k==='듣기'?'</details>':''}</section>`).join('')+
  `<h3 class="wh">오늘의 문장</h3><div class="tabs" style="margin:8px 0">${hideBtns()}</div><div class="${hide}">${s.e.map(e=>row([un(e.es),HAN(un(e.es)),un(e.ko)])).join('')}</div><h3 class="wh">오늘의 단어</h3><div class="${hide}">${s.w.map(w=>row([un(w[0]),HAN(w[0]),un(w[1])],{star:1})).join('')}</div><div class="nx"><button class="go" data-cstep="p">다음: 연습하기</button></div>`}
 if(S.cstep==='p'){const rv=K.back(s);h+=(s.R.length?`<p class="pt">글을 보면서 풀려면 ‘배우기’로 돌아가세요.</p>`:'')+`<h3>빈칸을 채우세요</h3><form id="cf">${mix2(s).map((e,i)=>{const[a,b]=e.f.split(/\[.+?\]/);return`<div class="cq"><label for="cf${i}">${e.ko}</label><p lang="es">${a}<input id="cf${i}" data-a="${esc(un(e.a))}" size="${Math.max(6,e.a.length+2)}" autocomplete="off" autocapitalize="off" spellcheck="false">${b} ${say(un(e.es))}</p><span class="rs" role="status"></span></div>`}).join('')}<button class="go">채점하기</button></form><h3 class="wh">문제</h3>${s.q.map((q,i)=>`<div class="cq"><p><b>${i+1}</b> ${q[0]}</p><details><summary>정답 보기</summary><p lang="es">${q[1]}</p></details></div>`).join('')}${rv.length?`<h3 class="wh">복습 콕</h3>${rv.map(e=>`<div class="cq"><p>${e.ko}</p><details><summary>스페인어 보기</summary><p><b lang="es">${e.es}</b> ${say(un(e.es))}</p></details></div>`).join('')}`:''}${s.m.map((m,i)=>`<h3 class="wh">써 보기</h3><p>${m}</p><textarea id="cm${i}" lang="es" rows="7" aria-label="내 글"></textarea><p id="cmn${i}">0단어</p>`).join('')}
  <div class="nx">${i?`<button data-go="course-${P[i-1].id}">이전 과</button>`:''}<button class="go" data-cdone="${s.id}">${S.cdone[s.id]?'다음 과로':'다 했어요, 다음 과로'}</button></div>`}
 if(S.cstep==='s')h+=`<div class="pages" id="pages"></div>`;return h},
abc(){return `<div class="hd"><div><h2>알파벳 27글자</h2><p>누르면 글자 이름과 예시 단어를 읽어 줘요.</p></div><a class="btn" href="pdf/spanish-alphabet.pdf" download="스페인어 알파벳.pdf">알파벳 쓰기 PDF 저장</a></div><div class="abc">${ALPHA.map(a=>`<button data-say="${a[1]}. ${a[3]}"><b>${a[0]}</b><strong>${a[1]}</strong> <span>${a[2]}</span><br><strong lang="es">${a[3]}</strong> <span>${a[4]}<br>${a[5]}</span></button>`).join('')}</div><h2>발음 규칙 열 가지</h2><p class="pt">스페인어는 적힌 대로 읽어요. 모음이나 n, s로 끝나면 뒤에서 두 번째 마디를, 그 밖의 자음으로 끝나면 마지막 마디를 세게 읽어요. 점(´)이 있으면 무조건 그곳이 세요.</p>${SOUNDS.map(s=>`<div class="row">${say(s[2])}${slow(s[2])}<div class="k"><b>${s[0]}</b><small>${s[1]}</small></div><div class="ko"><b lang="es">${s[2]}</b><small>${s[3]} · ${s[4]}</small></div></div>`).join('')}<div class="nx"><button class="go" data-go="course-1-1">교재 1-1 시작하기</button></div>`},
study(){const d=lesson(S.day),steps=d.test?[['q','퀴즈'],['d','대화']]:[['w','단어'],['s','문장'],['q','퀴즈'],['d','대화']];if(!steps.some(s=>s[0]===S.step))S.step=steps[0][0];
 let h=`<div class="hd"><div><h2>${d.n}일 ${d.t}</h2><p>${d.g}</p></div><a class="btn" ${dayPdf(d.n)}>${d.n}일 PDF 저장</a></div><div class="tabs" style="margin-bottom:16px">${steps.map(s=>`<button data-step="${s[0]}" aria-pressed="${S.step===s[0]}">${s[1]}</button>`).join('')}</div>`;
 if(S.step==='w'||S.step==='s')h+=(S.step==='s'?`<p class="pt">${d.p}</p>`:'')+`<div class="tabs" style="margin-bottom:14px">${hideBtns()}</div><div class="${hide}">${d[S.step].map(x=>row(x,{star:S.step==='w'})).join('')}</div><div class="nx"><button class="go" data-step="${S.step==='w'?'s':'q'}">다음: ${S.step==='w'?'문장':'퀴즈'}</button></div>`;
 if(S.step==='d')h+=`<div class="tabs"><button id="all">대화 전체 듣기</button><button id="open">내 말 모두 보기</button></div><div class="dl">${d.d.map(l=>l[0]==='N'?`<div class="n"><b lang="es">${l[1]}</b>${l[2]}<div class="a">${say(l[1])}${slow(l[1])}</div></div>`:`<div class="y"><span>내 차례: ${l[2]}</span><b lang="es" hidden>${l[1]}</b><div class="a"><button data-open="1">먼저 말해 보고 확인</button><span hidden>${say(l[1])}</span></div></div>`).join('')}</div><div class="nx"><button data-go="book-d${d.n}">문제집 ${d.n}일 보기</button>${d.n<28?`<button class="go" data-go="study-d${d.n+1}">${d.n+1}일로 가기</button>`:''}</div>`;
 if(S.step==='q')h+='<div class="qz" id="qz"></div>';return h},
book(){const i=BOOK.sections.findIndex(s=>s.id===S.sec),s=BOOK.sections[i],op=v=>DAYS.map(d=>`<option value="${d.n}" ${d.n===v?'selected':''}>${d.n}일</option>`).join(''),n=s.n||today();
 const ot={alpha:['spanish-alphabet','스페인어 알파벳'],words:['spanish-words','스페인어 단어장'],card:['spanish-card','스페인어 지갑 카드']}[s.id];
 const nav=`<div class="nx" style="justify-content:space-between;margin:14px 0">${i?`<button data-go="book-${BOOK.sections[i-1].id}">이전</button>`:'<span></span>'}${i<BOOK.sections.length-1?`<button class="go" data-go="book-${BOOK.sections[i+1].id}">다음</button>`:''}</div>`;
 return `<div class="hd"><div><h2>${s.n?s.n+'일 ':''}${s.t}</h2><p>${s.count>1?`${s.start}~${s.start+s.count-1}쪽`:s.start+'쪽'}</p></div>${s.n?`<a class="btn go" ${dayPdf(s.n)}>${s.n}일 PDF 저장</a>`:ot?`<a class="btn go" href="pdf/${ot[0]}.pdf" download="${ot[1]}.pdf">이 부분 PDF 저장</a>`:''}</div>
 <div class="range"><select id="ra" aria-label="시작하는 날">${op(n)}</select>부터<select id="rb" aria-label="끝나는 날">${op(Math.min(28,n+6-(n-1)%7))}</select>까지<button id="mk">골라서 PDF 저장</button><a class="btn" href="pdf/spanish-full.pdf" download="스페인어 28일 문제집.pdf">28일 전체 PDF</a><span id="mks" role="status"></span></div>${nav}<div class="pages" id="pages"></div>${nav}`},
words(){const cs=S.wsrc==='c',L=cs?K.parts[S.wp-1].ch.map(c=>({n:'c'+c.no,h:c.no+'장 '+c.t,w:c.s.flatMap(s=>s.w.filter(w=>w[2]).map(w=>[un(w[0]),HAN(w[0]),un(w[1])]))})):DAYS.filter(d=>!d.test).map(d=>({n:'d'+d.n,h:d.n+'일 '+d.t,w:d.w}));let h=`<div class="hd"><div><h2>단어장</h2><p>${cs?`교재 단어 ${K.secs.reduce((a,s)=>a+s.w.filter(w=>w[2]).length,0)}개`:'28일 여행 단어 144개'}${S.mine.length?`와 내가 추가한 ${S.mine.length}개`:''}</p></div><a class="btn" href="pdf/${cs?'course-words':'spanish-words'}.pdf" download="스페인어 ${cs?'교재':'28일'} 단어장.pdf">단어장 PDF 저장</a></div><div class="tabs" style="margin-bottom:10px"><button data-wsrc="c" aria-pressed="${cs}">교재</button><button data-wsrc="28" aria-pressed="${!cs}">28일 여행</button>${cs&&wf==='all'?`<select id="wp" aria-label="부 고르기">${K.parts.map(p=>`<option value="${p.no}" ${p.no===S.wp?'selected':''}>${p.no}부 ${p.t}</option>`).join('')}</select>`:''}</div><div class="tabs">${[['all','전체'],['star',`별표 ${S.star.length}`],['card','카드로 외우기']].map(x=>`<button data-wf="${x[0]}" aria-pressed="${wf===x[0]}">${x[1]}</button>`).join('')}${wf==='card'?'':hideBtns()}</div>`;
 if(wf==='card')return h+'<div id="fc"></div>';
 if(wf==='all')h+=`<form class="add" id="add"><input id="aes" lang="es" placeholder="스페인어 단어" aria-label="스페인어 단어" required maxlength="80"><input id="ako" placeholder="뜻" aria-label="뜻" required maxlength="80"><button class="go">단어 추가</button></form>`;
 h+=`<div class="${hide}">`;const st=x=>wf!=='star'||S.star.includes(x[0]);
 const M=S.mine.map((x,i)=>[x[0],'',x[1],i]).filter(st);if(M.length)h+=`<h3 class="wh" id="words-mine">내가 추가한 단어</h3>${M.map(x=>row(x,{star:1,del:x[3]})).join('')}`;
 const LL=wf==='star'?[...K.chaps.map(c=>({n:'c'+c.no,h:c.no+'장 '+c.t,w:c.s.flatMap(s=>s.w.filter(w=>w[2]).map(w=>[un(w[0]),HAN(w[0]),un(w[1])]))})),...DAYS.filter(d=>!d.test).map(d=>({n:'d'+d.n,h:d.n+'일 '+d.t,w:d.w}))]:L;let any=M.length;const sw=new Set();for(const d of LL){const W=d.w.filter(x=>st(x)&&(wf!=='star'||(!sw.has(x[0])&&sw.add(x[0]))));if(W.length){any=1;h+=`<h3 class="wh" id="words-${d.n}">${d.h}</h3>${W.map(x=>row(x,{star:1})).join('')}`}}
 return h+(any?'':'<p class="pt">아직 별표한 단어가 없어요. 전체에서 ☆를 누르면 여기에 모여요.</p>')+'</div>'},
find(){return `<h2>여행 중에 바로 찾기</h2><input id="q" type="search" placeholder="예: 화장실, 계산서, billete" aria-label="표현 검색" style="width:100%;max-width:520px;margin:16px 0"><div id="res"></div>`},
dele(){return `<h2>목표: DELE B1</h2><p class="pt big">교재의 추천 순서대로 하루 한 과씩 풀면, 시험에 필요한 185과를 약 6개월에 한 바퀴 돌 수 있어요. 교재만으로 합격이 보장되지는 않아요. 날마다 듣기와 말하기 연습을 30분쯤 더해 주세요.</p><h3>시험 구성</h3><table><tr><th>영역</th><th>시간</th><th>과제</th></tr><tr><td>읽기</td><td>70분</td><td>5개, 30문항</td></tr><tr><td>듣기</td><td>40분</td><td>5개, 30문항</td></tr><tr><td>쓰기</td><td>60분</td><td>2개</td></tr><tr><td>말하기</td><td>15분, 준비 15분</td><td>발표, 대화, 사진, 상황극</td></tr></table><p class="big">‘읽기+쓰기’와 ‘듣기+말하기’에서 각각 50점 만점에 30점을 넘어야 합격이에요. 한쪽 점수로 다른 쪽을 메울 수 없어요.</p><h3 style="margin-top:28px">11월 13일 시험까지 (1월 1일부터 하루 한 과)</h3><table><tr><th>2027년</th><th>교재</th><th>할 일</th></tr>${[['1월~2월 초','1부','첫걸음, 현재형'],['2월~3월 초','2부','여행과 일상 회화'],['3월~4월 초','3부','과거, 미래, 대명사'],['4월~5월 중순','4부','접속법, 가정, 연결'],['5월 말','8부','빈틈 문법, 주제 표현'],['6월~7월 초','7부','시험 유형 익히기'],['7월~9월 초','5·6부','의전과 업무 회화'],['9월~시험','다시 7부','공개 예시 시험지로 시간 재기, 약점 보강']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</table><h3>2027년 B1 시험일과 접수 마감</h3><table><tr><th>시험일</th><th>접수 마감</th></tr>${[['4월 2일','2월 10일'],['5월 22일','4월 7일'],['7월 9일','5월 12일'],['10월 15일','9월 1일'],['11월 13일','9월 29일']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table><p>2026년 12월에 확인한 일정이에요. 시험장마다 여는 회차가 다르니 접수 전에 <a href="https://examenes.cervantes.es/">세르반테스 문화원 시험 사이트</a>에서 확인하세요.</p>`}
};
function render(){chrome();$('main').innerHTML=VIEW[S.tab]();if(S.tab==='course'&&S.cstep==='s')pages();
 if(S.tab==='study'&&S.step==='q'){if(!Q||Q.day!==S.day)newQuiz(lesson(S.day));quiz()}
 if(S.tab==='book')pages();if(S.tab==='find'){$('q').value=q;find()}if(S.tab==='words'&&wf==='card')card()}

/* 문제집: 문제집 스타일이 사이트와 섞이지 않게 따로 그림 */
let css=null;const ro=new ResizeObserver(()=>fit());
async function pages(){const h=$('pages'),key=S.tab+S.sec+S.cid;css=css||fetch('css/book.css').then(r=>r.text());let c;try{c=await css}catch(e){css=null;h.textContent='학습지를 불러오지 못했어요. 새로 고침해 주세요.';return}try{await Promise.all(['16px "Patrick Hand"','700 16px Pretendard','400 16px Pretendard'].map(f=>document.fonts.load(f,'가a')))}catch(e){}if(!h.isConnected||S.tab+S.sec+S.cid!==key||h.shadowRoot)return;
 const r=h.attachShadow({mode:'open'});r.innerHTML=`<style>${c} .book{display:grid;gap:18px;width:210mm;transform-origin:0 0}.pg{box-shadow:0 1px 4px #0003}</style><div class="book"></div>`;const bk=r.querySelector('.book');
 if(S.tab==='course'){CBOOK.setStage(bk);bk.innerHTML=CBOOK.show(K.get(S.cid))}else bk.innerHTML=BOOK.section(S.sec);
 r.addEventListener('click',e=>{const a=e.target.closest('a');if(!a)return;e.preventDefault();const m=a.getAttribute('href');go(m.startsWith('#a-')?'book-ans':'book-'+m.slice(3))});ro.disconnect();ro.observe(h);fit()}
function fit(){const h=$('pages');if(!h||!h.shadowRoot)return;const b=h.shadowRoot.querySelector('.book'),cs=getComputedStyle(h),p=parseFloat(cs.paddingLeft)*2,w=h.clientWidth-p,k=Math.min(1,w/b.offsetWidth);b.style.transform=`translateX(${Math.max(0,(w-b.offsetWidth*k)/2)}px) scale(${k})`;h.style.height=b.offsetHeight*k+p+'px'}
let lib=null;const loadLib=()=>lib=lib||new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/pdf-lib.min.js';s.onload=ok;s.onerror=()=>{lib=null;no()};document.head.append(s)});
async function cpdf(id,bt){const s=K.get(id),tx=bt.textContent;bt.disabled=true;bt.textContent='만드는 중이에요';
 try{await loadLib();const{PDFDocument}=PDFLib,r=await fetch(`pdf/ch-${pad(s.c.no)}.pdf`);if(!r.ok)throw 0;const d=await PDFDocument.load(await r.arrayBuffer()),o=await PDFDocument.create(),m=CPAGES[s.c.no],[a,n]=m[id];(await o.copyPages(d,[...Array(n).keys()].map(i=>a+i).concat(m.ans[id]))).forEach(p=>o.addPage(p));o.setTitle(`스페인어 ${id} ${s.t}`);down(await o.save(),`스페인어 ${id}.pdf`)}catch(e){$('av').textContent='PDF를 만들지 못했어요. 다시 눌러 주세요.'}bt.textContent=tx;bt.disabled=false}
function down(b,name){const u=URL.createObjectURL(new Blob([b],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=name;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)}
const un=t=>t.replace(/<\/?b>/g,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&');
const mix2=s=>shuf(s.e,s.i+3);
async function merge(){let a=+$('ra').value,b=+$('rb').value;if(a>b)[a,b]=[b,a];const m=$('mks'),bt=$('mk');bt.disabled=true;m.textContent='만드는 중이에요';
 try{await loadLib();const{PDFDocument}=PDFLib,o=await PDFDocument.create(),D=[];for(let n=a;n<=b;n++){const r=await fetch(`pdf/day-${pad(n)}.pdf`);if(!r.ok)throw 0;D.push(await PDFDocument.load(await r.arrayBuffer()))}
 const A=[];for(const d of D){const p=await o.copyPages(d,[0,1,2]);p.forEach(x=>x.node.delete(PDFLib.PDFName.of('Annots')));o.addPage(p[0]);o.addPage(p[1]);A.push(p[2])}A.forEach(p=>o.addPage(p));o.setTitle(`스페인어 ${a}~${b}일`);
 const u=URL.createObjectURL(new Blob([await o.save()],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=a===b?`스페인어 ${a}일.pdf`:`스페인어 ${a}-${b}일.pdf`;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),60000);m.textContent='저장했어요. 정답은 맨 뒤에 있어요.'}catch(e){m.textContent='PDF를 만들지 못했어요. 다시 눌러 주세요.'}bt.disabled=false}

/* 단어 카드 */
let fcs=false;const allw=()=>{const t=new Set();return[...S.mine.map(x=>[x[0],'',x[1]]),...K.secs.flatMap(s=>s.w.map(w=>[un(w[0]),HAN(w[0]),un(w[1])])),...DAYS.filter(d=>!d.test).flatMap(d=>d.w)].filter(x=>!t.has(x[0])&&t.add(x[0]))};
function card(){const all=[...S.mine.map(x=>[x[0],'',x[1]]),...(S.wsrc==='c'?K.parts[S.wp-1].ch.flatMap(c=>c.s.flatMap(s=>s.w.filter(w=>w[2]).map(w=>[un(w[0]),HAN(w[0]),un(w[1])]))):DAYS.filter(d=>!d.test).flatMap(d=>d.w))],L=wf==='card'&&fcs&&S.star.length?allw().filter(x=>S.star.includes(x[0])):all;if(!fc)fc={L:mix(L.length?L:all),i:0,o:false};
 if(fc.i>=fc.L.length){$('fc').innerHTML=`<div class="fc"><b>한 바퀴 다 돌았어요</b></div><button class="go" data-fc="re">다시 섞기</button>`;return}const x=fc.L[fc.i];
 $('fc').innerHTML=`<p style="margin-top:14px">${fcs&&S.star.length?'별표한 단어':S.wsrc==='c'?S.wp+'부 단어':'28일 여행 단어'} ${fc.i+1} / ${fc.L.length} ${S.star.length?`<button data-fcs="1">${fcs?'전체로 바꾸기':'별표만 보기'}</button>`:''}</p><button class="fc" data-fc="flip"><b lang="es">${esc(x[0])}</b><span>${fc.o?esc(x[2])+(x[1]?'<br>'+esc(x[1]):''):'눌러서 뜻 보기'}</span></button><div class="tabs">${say(x[0])}${slow(x[0])}<button data-fc="again">몰라요, 별표</button><button class="go" data-fc="ok">알아요</button></div>`}

/* 찾기 */
const nm=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');
function find(){const k=nm(q.trim()),seen=new Set();
 const A=K.secs.flatMap(s=>[...s.e.map(e=>[un(e.es),HAN(un(e.es)),un(e.ko)]),...s.w.map(w=>[un(w[0]),HAN(w[0]),un(w[1])])].map(x=>[...x,{t:s.t,n:0,id:s.id,s:[]}])).concat(DAYS.filter(d=>!d.test).flatMap(d=>[...d.s,...d.o.map(o=>[o[0],'',o[1]]),...d.w].map(x=>[...x,d]))).concat(S.mine.map(x=>[x[0],'',x[1],{t:'',n:0,s:[]}])).filter(x=>!seen.has(x[0])&&seen.add(x[0]));
 const R=k?A.filter(x=>nm(x[0]+' '+x[2]+' '+x[3].t).includes(k)):A.filter(x=>x[3].s.some(s=>s[0]===x[0]));
 $('res').innerHTML=R.length?`<p>${k?'찾은 표현':'여행 핵심 문장'} ${R.length}개${R.length>150?', 앞의 150개만 보여요':''}</p>`+R.slice(0,150).map(x=>row([x[0],[x[1],x[3].id?x[3].id+'과':x[3].n?x[3].n+'일':'내 단어'].filter(Boolean).join(' · '),x[2]])).join(''):'<p>찾는 표현이 없어요. 더 짧은 낱말로 찾아보세요.</p>'}

/* 퀴즈 */
function mix(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function newQuiz(d){const L=d.test?weekOf(d.test):[d],W=mix(L.flatMap(x=>x.w)),SS=mix(L.flatMap(x=>x.s)),F=mix(L.flatMap(x=>x.f)),O=mix(L.flatMap(x=>x.o)),pick=(a,x,i)=>mix([x,...mix(a.filter(y=>y[i]!==x[i])).slice(0,3)]).map(y=>y[i]),old=d.test||d.n===1?[]:reviewOf(d.n).slice(2,3),k=d.test?2:1,ans=f=>f[0].match(/\[(.*?)\]/)[1].toLowerCase();
 Q={day:d.n,i:0,ok:0,miss:[],L:[
 ...W.slice(0,2*k).map(w=>({t:'무슨 뜻일까요?',h:w[0],say:w[0],a:w[2],op:pick(W,w,2),w})),
 ...old.map(w=>({t:'며칠 전에 배웠어요. 무슨 뜻일까요?',h:w[0],say:w[0],a:w[2],op:pick([...W,w],w,2),w})),
 ...SS.slice(0,2*k).map(s=>({t:'듣고 맞는 문장을 고르세요',h:'',say:s[0],ear:s[1],a:s[0],op:pick(SS,s,0),w:s})),
 ...F.slice(0,2).map(f=>({t:f[1],h:f[0].replace(/\[.*?\]/,'____'),a:ans(f),op:mix([ans(f),...mix([...new Set(F.map(ans))].filter(y=>y!==ans(f))).slice(0,3)]),w:[f[0].replace(/[\[\]]/g,''),'',f[1]]})),
 ...O.slice(0,2*k).map(o=>({t:'순서대로 눌러 문장을 만드세요',h:o[1],ord:mix(chips(o[0])),got:[],a:chips(o[0]).join(' '),w:[o[0],'',o[1]]}))]}}
function quiz(){const z=$('qz');if(!z)return;if(Q.i>=Q.L.length){const n=Q.L.length,p=Q.ok/n>=.7;z.innerHTML=`<h3>${n}문제 중 ${Q.ok}문제를 맞혔어요</h3><p>${p?'타일을 칠했어요. 이제 문제집 뒷장을 풀고, 대화로 마무리하세요.':'70%를 넘으면 타일이 칠해져요. 틀린 표현을 듣고 한 번 더 해 봐요.'}</p>${Q.miss.map(x=>row(x)).join('')}<div class="tabs" style="margin-top:18px"><button id="re" class="${p?'':'go'}">다시 풀기</button><button class="${p?'go':''}" data-step="d">대화 연습하기</button></div>`;return}
 const c=Q.L[Q.i],D=c.res!==undefined;z.innerHTML=`<div class="bar"><i style="width:${Q.i/Q.L.length*100}%"></i></div><p>${c.t}</p><h3>${c.h||''} ${c.say?`<span style="display:inline-flex;gap:8px;vertical-align:middle">${say(c.say)}${slow(c.say)}</span>`:''}</h3>`+(c.ear?`<details style="margin-bottom:14px"><summary>소리가 안 들리면 한글 발음 보기</summary>${c.ear}</details>`:'')+
 (c.ord?`<div class="bk">${c.got.map((i,k)=>`<button data-un="${k}" ${D?'disabled':''}>${c.ord[i]}</button>`).join('')}</div><div class="tabs">${c.ord.map((w,i)=>c.got.includes(i)?'':`<button data-put="${i}">${w}</button>`).join('')}</div>`:`<div class="op">${c.op.map((o,i)=>`<button data-op="${i}" ${D?'disabled':''} class="${D?(o===c.a?'r':i===c.pick?'x':''):''}">${o}</button>`).join('')}</div>`)+
 `<div class="fb" role="status">${D?`<b>${c.res?'맞았어요!':'아쉬워요.'}</b> ${c.w[0]} = ${c.w[2]}<br><button class="go" id="nq" style="margin-top:12px">${Q.i+1<Q.L.length?'다음 문제':'결과 보기'}</button>`:''}</div>`;if(D)$('nq').focus({preventScroll:true})}
function mark(r){const c=Q.L[Q.i];c.res=r;if(r)Q.ok++;else Q.miss.push(c.w);if(c.ord||c.h.includes('____'))speak(c.w[0]).catch(()=>{});quiz()}

/* 주소: #study-d5, #book-ans, #words-d3 */
function go(h){if(location.hash==='#'+h)route();else location.hash=h}
const up=()=>{const t=$('tabs');if(t.getBoundingClientRect().top<=0||scrollY>t.offsetTop){const h=document.querySelector('.top');scrollTo(0,h.offsetTop+h.offsetHeight)}};
function route(first){const[t,...r]=location.hash.slice(1).split('-'),id=r.join('-'),n=/^d([1-9]|1\d|2[0-8])$/.test(id)?+id.slice(1):0;S.tab=VIEW[t]?t:'today';if(S.tab==='course'&&K.get(id)&&id!==S.cid){S.cid=id;S.cstep='l'}if(S.tab==='words'&&/^c\d+$/.test(id)&&K.chaps[id.slice(1)-1]){S.wsrc='c';S.wp=K.chaps[id.slice(1)-1].p.no}else if(S.tab==='words'&&/^d\d+$/.test(id))S.wsrc='28';
 if(S.tab==='study'){if(n&&n!==S.day){S.day=n;S.step='w';Q=null}else if(n)S.step='w'}
 if(S.tab==='book'){if(BOOK.sections.some(s=>s.id===id)){S.sec=id;if(n)S.day=n}else S.sec='d'+S.day}
 if(S.tab==='words'&&id)wf='all';render();
 const w=S.tab==='words'&&id&&$('words-'+id);if(w)w.scrollIntoView();else if(first!==true)up()}
addEventListener('hashchange',route);

document.addEventListener('click',async e=>{const r=e.target.closest('.hk .ko,.he .k');if(r){r.closest('.row').classList.toggle('show');return}
 const b=e.target.closest('button');if(!b)return;const D=b.dataset;
 if(D.say){speak(D.say,D.slow?.6:.9).catch(()=>{});return}
 if(D.go){go(D.go);return}
 if(b.id==='dlToday'){cpdf(cnext().id,b);return}
 if(D.cpdf){cpdf(D.cpdf,b);return}
 if(D.cstep){S.cstep=D.cstep;render();up();return}
 if(D.cdone){S.cdone[D.cdone]=1;save();const P=K.path(S.path),n=P[P.indexOf(K.get(D.cdone))+1];S.cstep='l';if(n)go('course-'+n.id);else render();return}
 if(D.read){const x=K.get(S.cid).R[D.read].x;b.disabled=true;try{for(const l of x)for(const t of un(l).replace(/^(—|\d+\.|[A-Z]\.)\s*/,'').replace(/\(\d+\)_+/g,'…').match(/[^.!?…]+[.!?…»]*/g)||[]){if(!b.isConnected)throw 0;if(t.trim())await speak(t.trim(),D.slow?.65:.92)}}catch(z){}b.disabled=false;return}
 if(D.wsrc){S.wsrc=D.wsrc;fc=null;if(location.hash!=='#words')history.replaceState(null,'','#words');render();return}
 if(D.fcs){fcs=!fcs;fc=null;card();return}
 if(D.step){S.step=D.step;render();up();return}
 if(D.hide){hide=hide===D.hide?'':D.hide;render();return}
 if(D.star){const i=S.star.indexOf(D.star);i<0?S.star.push(D.star):S.star.splice(i,1);fc=null;save();if(S.tab==='words')render();else{b.textContent=i<0?'★':'☆';b.setAttribute('aria-pressed',i<0)}return}
 if(D.del){const[x]=S.mine.splice(+D.del,1);S.star=S.star.filter(s=>s!==x[0]);fc=null;save();render();return}
 if(D.wf){wf=D.wf;fc=null;render();return}
 if(D.fc){const x=fc.L[fc.i];if(D.fc==='re')fc=null;else if(D.fc==='flip')fc.o=!fc.o;else{if(D.fc==='again'){if(!S.star.includes(x[0]))S.star.push(x[0]);save()}fc.i++;fc.o=false}card();return}
 if(b.id==='mk'){merge();return}
 if(D.open){const y=b.closest('.y');y.querySelector('b').hidden=false;b.hidden=true;b.nextElementSibling.hidden=false;return}
 if(b.id==='open'){document.querySelectorAll('[data-open]').forEach(x=>{if(!x.hidden)x.click()});return}
 if(b.id==='all'){b.disabled=true;try{for(const l of lesson(S.day).d){if(!b.isConnected)break;await speak(l[1])}}catch(x){}b.disabled=false;return}
 if(b.id==='re'){newQuiz(lesson(S.day));quiz();return}
 if(b.id==='nq'){Q.i++;if(Q.i>=Q.L.length&&Q.ok/Q.L.length>=.7){S.done[S.day]=Math.max(S.done[S.day]||0,Math.round(Q.ok/Q.L.length*100));save();chrome()}quiz();return}
 if(D.op){const c=Q.L[Q.i];c.pick=+D.op;mark(c.op[c.pick]===c.a);return}
 if(D.put){const c=Q.L[Q.i];c.got.push(+D.put);if(c.got.length===c.ord.length)mark(c.got.map(i=>c.ord[i]).join(' ')===c.a);else quiz();return}
 if(D.un){Q.L[Q.i].got.splice(+D.un,1);quiz()}
});
document.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='cf'){let ok=0,n=0;e.target.querySelectorAll('input').forEach(i=>{n++;const a=i.dataset.a,v=i.value.trim(),g=v&&(nrm(v)===nrm(a)||v===a),r=i.closest('.cq').querySelector('.rs');if(g)ok++;r.textContent=g?(v.toLowerCase()===a.toLowerCase()?'맞았어요':`맞았어요. 정확한 철자는 ${a}`):`정답: ${a}`;r.className='rs '+(g?'good':'bad')});$('av').textContent='';e.target.querySelector('button.go').textContent=`${n}개 중 ${ok}개 맞음, 다시 채점`;return}if(e.target.id!=='add')return;const a=$('aes').value.trim(),b=$('ako').value.trim();if(!a||!b)return;S.mine=S.mine.filter(x=>x[0]!==a);S.mine.unshift([a,b]);fc=null;save();render();$('aes').focus()});
document.addEventListener('input',e=>{if(e.target.id==='q'){q=e.target.value;find()}if(/^cm\d$/.test(e.target.id))$('cmn'+e.target.id[2]).textContent=(e.target.value.trim().match(/\S+/g)||[]).length+'단어'});
document.addEventListener('change',e=>{if(e.target.id==='path'){S.path=e.target.value;save();render()}if(e.target.id==='wp'){S.wp=+e.target.value;fc=null;render()}});
$('side').addEventListener('click',e=>{const a=e.target.closest('a');if(a&&a.hash===location.hash){e.preventDefault();route()}});
route(true);
}
