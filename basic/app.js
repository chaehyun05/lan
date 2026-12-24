{
const $=s=>document.querySelector(s),KEY='lan-basic-'+BOOK.id,D=BOOK.days,U=unitsOf(BOOK);
let S={done:{},wrong:{},day:1};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const today=()=>(D.find(d=>!S.done[d.d])||D[D.length-1]).d;
const pdf=n=>`pdf/day-${String(n).padStart(3,'0')}.pdf`;
document.documentElement.style.setProperty('--c',BOOK.color);
$('#subs').innerHTML='<a href="../index.html">전체 과목</a>'+BOOKS.map(b=>`<a href="../${b.id}/index.html" style="--c:${b.color}"${b.id==BOOK.id?' aria-current="page"':''}>${b.name}</a>`).join('');
$('#subs [aria-current]').scrollIntoView({block:'nearest',inline:'center'});
$('#note').textContent=BOOK.note;$('#note').hidden=!BOOK.note;
$('#pdfAll').href='pdf/all.pdf';$('#pdfAll').download=BOOK.name+' 전체 학습지.pdf';
const TABS=[['today','오늘 공부'],['day','강의'],['book','문제집'],['card','핵심 카드'],['wrong','틀린 문제'],['find','찾기']];
let tab='today',n=today(),step='learn',quiz=null,card=null,hide=false,q='';
const name=d=>d.k=='learn'?`${d.u[0]}~${d.u[d.u.length-1]}단원`:d.t;
function chrome(){
  const c=Object.keys(S.done).length,t=today();
  $('#prog').textContent=c>=D.length?`${D.length}일을 모두 마쳤어요!`:`오늘 할 분량은 ${t}일차 ${D[t-1].t}. ${D.length}일 중 ${c}일을 끝냈어요.`;
  $('#pdfToday').href=pdf(t);$('#pdfToday').download=`${BOOK.name} ${t}일차.pdf`;
  $('#tabs').innerHTML=TABS.map(([k,l])=>`<a href="#${k=='day'||k=='book'?k+'-'+n:k}"${k==tab?' aria-current="page"':''}>${l}${k=='wrong'&&Object.keys(S.wrong).length?` <b>${Object.keys(S.wrong).length}</b>`:''}</a>`).join('');
  const to=tab=='book'?'book':'day';
  LAN_SIDE($('#side'),`<details${matchMedia('(min-width:861px)').matches?' open':''}><summary>목차에서 고르기</summary>${BOOK.parts.map((p,i)=>{const L=D.filter(d=>d.p==i),f=L.filter(d=>S.done[d.d]).length;return`<details class="part" data-pt="${i}"><summary>${i+1}. ${esc(p.t)}<small>${f}/${L.length}</small></summary>${L.map(d=>`<a href="#${to}-${d.d}"${d.d==n&&(tab=='day'||tab=='book')?' aria-current="page"':''}><i>${S.done[d.d]?'✓':d.d}</i><span>${esc(d.k=='learn'&&d.u.length>1?d.t+' 외':d.t)}</span></a>`).join('')}</details>`}).join('')}</details>`,tab=='day'||tab=='book'?n:'');
}
// 문제를 푼 뒤에는 그 문제에 나온 한자어만 풀어 준다
const hanjaOf=x=>hanja((x.hj||[]).filter(h=>(x.s+' '+(x.x||'')).includes(h[0])));
const item=(d,x)=>({...x,d:d.d});
function choices(x){
  const d=D[x.d-1],r=Math.random,own=questions(BOOK,d).g.map(y=>y.a);
  const more=BOOK.parts[d.p].u.flatMap(u=>u.r?u.r.map(y=>y[0]):(u.f||[]).map(keyOf));
  const near=[...new Set([...mix(own,r),...mix(more,r)])].filter(y=>y!=x.a).slice(0,3);
  return mix([x.a,...near],r);
}
function start(L,day){quiz={L,i:0,ok:0,day,pick:null};next0()}
function next0(){const x=quiz.L[quiz.i];quiz.pick=null;if(x&&x.k=='g')quiz.op=choices(x)}
function quizHTML(){
  const x=quiz.L[quiz.i];
  if(!x){const t=quiz.L.length;return`<div class="end"><p class="score">${quiz.ok}<small>/${t}</small></p><p>${quiz.ok==t?'모두 맞았어요!':'틀린 문제는 ‘틀린 문제’ 탭에 모아 두었어요.'}</p><p>${quiz.day&&quiz.day<D.length?`<a class="btn go" href="#day-${quiz.day+1}">${quiz.day+1}일차로</a> `:''}<button data-again>다시 풀기</button></p></div>`}
  const p=quiz.pick,done=p!=null;
  let b='';
  if(x.k=='g')b=quiz.op.map(o=>`<button data-op="${esc(o)}"${done?` disabled class="${o==x.a?'right':o==p?'bad':''}"`:''}>${esc(o)}</button>`).join('');
  if(x.k=='ox')b=['O','X'].map(o=>`<button class="oxb${done?o==x.a?' right':o==p?' bad':'':''}" data-op="${o}"${done?' disabled':''}>${o}</button>`).join('');
  if(x.k=='q')b=done?'':'<button data-op="?">답 보기</button>';
  const good=p==x.a;
  return`<div class="qz"><p class="cnt">${quiz.i+1} / ${quiz.L.length}</p><p class="qs">${x.k=='g'?gap(x.s,done?`<mark>${esc(x.a)}</mark>`:'<i class="gap"></i>'):esc(x.s)}</p><div class="ops ${x.k}">${b}</div>${done?`<div class="fb" role="status">${x.k=='q'&&p=='?'?`<p><b>답</b> ${esc(x.x)}</p>${hanjaOf(x)}<p><button data-self="1" class="go">맞았어요</button> <button data-self="0">틀렸어요</button></p>`:`<p><b>${good?'맞았어요!':'아쉬워요.'}</b> ${x.x?esc(x.x):good?'':'정답은 ‘'+esc(x.a)+'’'}</p>${hanjaOf(x)}<p><button class="go" data-next>다음</button></p>`}</div>`:''}</div>`;
}
function mark(ok){const x=quiz.L[quiz.i],k=x.d+'.'+x.id;if(ok){quiz.ok++;if(tab=='wrong')delete S.wrong[k]}else S.wrong[k]=1;save()}
function advance(){quiz.i++;next0();if(!quiz.L[quiz.i]&&quiz.day){S.done[quiz.day]=1;save()}draw()}
function todayHTML(){const t=D[today()-1];return LAN_START({sub:'하루에 한 장. 읽고 바로 풀어 봐요.',items:[{n:t.d,t:esc(t.k=='learn'&&t.u.length>1?t.t+' 외':t.t),s:esc(name(t)),h:'#day-'+t.d,d:S.done[t.d]}],parts:BOOK.parts.map((p,i)=>{const L=D.filter(d=>d.p==i);return{t:`${i+1}. ${esc(p.t)}`,d:L.filter(d=>S.done[d.d]).length,n:L.length,h:'#day-'+(L.find(d=>!S.done[d.d])||L[0]).d}})})}
function dayHTML(){
  const d=D[n-1],us=BOOK.parts[d.p].u.filter(u=>d.u.includes(u.n));
  let h=`<div class="title"><div><p>${d.p+1}파트 ${esc(BOOK.parts[d.p].t)}</p><h2>${d.d}일차 <span>${esc(name(d))}</span></h2></div><a class="btn" href="${pdf(n)}" download="${BOOK.name} ${n}일차.pdf">${n}일차 PDF 저장</a></div>`;
  if(d.k!='test')h+=`<div class="steps"><button data-step="learn" aria-pressed="${step=='learn'}">배우기</button><button data-step="quiz" aria-pressed="${step=='quiz'}">풀어 보기</button></div>`;
  if(step=='quiz'||d.k=='test'){if(!quiz){const Q=questions(BOOK,d);start([...Q.g,...Q.q].map(x=>item(d,x)),n)}return h+quizHTML()}
  h+=`<p><button data-hide aria-pressed="${hide}">${hide?'핵심어 보이기':'핵심어 가리기'}</button></p><div class="learn${hide?' hide':''}">`;
  h+=d.k=='table'?`<table><tr><th>${us[0].h[0]}</th><th>${us[0].h[1]}</th></tr>${us[0].r.slice(...d.s).map(x=>`<tr><td><mark tabindex="0">${esc(x[0])}</mark></td><td>${esc(x[1])}</td></tr>`).join('')}</table>`:us.map(u=>`<article><b>${u.n}</b><div>${(x=>`<h3>${x.t}</h3>`+x.f.map(f=>`<p>${f.replace('<mark>','<mark tabindex="0">')}</p>`).join('')+x.tip+x.hj)(learn(u))}</div></article>`).join('');
  return h+`</div><p><button class="go big" data-step="quiz">풀어 보기</button></p>`;
}
const all=()=>U.flatMap(u=>u.r?u.r.map(x=>x[1]+' → ['+x[0]+']'):(u.f||[]));
function cardHTML(){
  if(!card){const p=BOOK.parts[D[n-1].p],s=card===null?'part':'';card={part:D[n-1].p,L:null,i:0,open:false}}
  if(!card.L){const us=card.part=='all'?U:BOOK.parts[card.part].u;card.L=mix(us.flatMap(u=>u.r?u.r.map(x=>x[1]+' → ['+x[0]+']'):(u.f||[])),Math.random);card.i=0;card.open=false}
  const f=card.L[card.i];
  return`<div class="title"><h2>핵심 카드</h2><label>범위 <select id="cp"><option value="all">전체</option>${BOOK.parts.map((p,i)=>unitsHas(p)?`<option value="${i}"${card.part===i?' selected':''}>${i+1}. ${esc(p.t)}</option>`:'').join('')}</select></label></div>${f?`<button class="card" data-open><small>${card.i+1} / ${card.L.length}</small><span>${card.open?hl(f):gap(f)}</span>${card.open?hanjaOf({s:f,hj:U.find(u=>u.f?.includes(f))?.hj}):''}<em>${card.open?'다음 카드로 넘어가세요':'눌러서 답 보기'}</em></button><p class="ops"><button data-back ${card.i?'':'disabled'}>이전</button><button class="go" data-fwd>다음</button></p>`:`<div class="end"><p>카드를 모두 봤어요.</p><button data-re>다시 섞기</button></div>`}`;
}
const unitsHas=p=>p.u.some(u=>u.r||(u.f||[]).length);
function wrongHTML(){
  if(!quiz){const L=Object.keys(S.wrong).map(k=>{const[a,id]=k.split('.'),d=D[a-1],Q=d&&questions(BOOK,d),x=Q&&[...Q.g,...Q.q].find(y=>y.id==id);if(!x)delete S.wrong[k];return x&&item(d,x)}).filter(Boolean);if(!L.length)return'<div class="title"><h2>틀린 문제</h2></div><p>아직 틀린 문제가 없어요. 문제를 풀다가 틀리면 여기에 모여요.</p>';start(mix(L,Math.random),0)}
  return`<div class="title"><div><h2>틀린 문제</h2><p>다시 풀어서 맞히면 목록에서 빠져요.</p></div></div>`+quizHTML();
}
function found(){
  const w=q.trim().toLowerCase();if(!w)return'<p>궁금한 낱말을 넣어 보세요. 단원 제목과 내용을 모두 찾아요.</p>';
  const R=U.map(u=>[u,[...(u.f||[]).map(plain),...(u.r||[]).map(x=>x.join(': ')),...(u.q?[u.q[1]+' → '+(u.q[0]=='Q'?'':u.q[0]+'. ')+u.q[2]]:[])].filter(s=>s.toLowerCase().includes(w))]).filter(([u,l])=>l.length||u.t.toLowerCase().includes(w)).slice(0,60);
  return R.length?R.map(([u,l])=>{const d=D.find(d=>d.u.includes(u.n))||D.find(d=>d.t==u.t);return`<a class="hit" href="#day-${d.d}"><b>${esc(u.t)}</b><small>${d.d}일차</small>${(l.length?l:(u.f||[]).map(plain)).slice(0,4).map(s=>`<p>${esc(s)}</p>`).join('')}</a>`}).join(''):'<p>찾는 내용이 없어요. 더 짧은 낱말로 찾아보세요.</p>';
}
function fit(){document.querySelectorAll('.shp').forEach(e=>{e.firstElementChild.style.zoom=Math.min(1,e.clientWidth/794)})}
function draw(){
  chrome();
  $('#view').innerHTML=tab=='today'?todayHTML():tab=='day'?dayHTML():tab=='card'?cardHTML():tab=='wrong'?wrongHTML():tab=='find'?`<div class="title"><h2>찾기</h2></div><input id="q" type="search" placeholder="예: 연차, 환율, 악수" aria-label="찾을 낱말" value="${esc(q).replace(/"/g,'&quot;')}"><div id="res">${found()}</div>`:
  `<div class="title"><h2>${n}일차 학습지</h2><a class="btn" href="${pdf(n)}" download="${BOOK.name} ${n}일차.pdf">${n}일차 PDF 저장</a></div>${sheet(BOOK,D[n-1]).map(h=>`<div class="shp">${h}</div>`).join('')}<p class="ops"><button data-go="${n-1}" ${n>1?'':'disabled'}>이전 날</button><button data-go="${n+1}" ${n<D.length?'':'disabled'}>다음 날</button></p>`;
  if(tab=='book')fit();
}
function route(){
  const[a,b]=location.hash.slice(1).split('-');tab=TABS.some(t=>t[0]==a)?a:'today';
  if(+b>=1&&+b<=D.length)n=+b;quiz=null;step='learn';hide=false;if(tab=='card')card=null;
  draw();const y=$('#tabs').offsetTop;if(scrollY>y)scrollTo(0,$('.body').offsetTop-60);
  const c=$('#side a[aria-current]'),s=$('#side');if(c&&innerWidth>860)s.scrollTop=c.offsetTop-s.clientHeight/2;
}
addEventListener('hashchange',route);addEventListener('resize',fit);
$('#view').addEventListener('click',e=>{
  const m=e.target.closest('.hide mark');if(m){m.classList.toggle('on');return}
  const b=e.target.closest('button');if(!b)return;const t=b.dataset;
  if(t.step){step=t.step;quiz=null;draw();return}
  if('hide'in t){hide=!hide;draw();return}
  if(t.op){quiz.pick=t.op;const x=quiz.L[quiz.i];if(x.k!='q')mark(t.op==x.a);draw();$('[data-next],[data-self]')?.focus();return}
  if(t.self){mark(t.self=='1');advance();return}
  if('next'in t){advance();$('.ops button')?.focus();return}
  if('again'in t){quiz=null;draw();return}
  if('open'in t){card.open=!card.open;draw();$('.card').focus();return}
  if('fwd'in t){card.i++;card.open=false;draw();return}
  if('back'in t){card.i--;card.open=false;draw();return}
  if('re'in t){card.L=null;draw();return}
  if(t.go)location.hash='book-'+t.go;
});
$('#view').addEventListener('keydown',e=>{if((e.key=='Enter'||e.key==' ')&&e.target.matches('.hide mark')){e.preventDefault();e.target.classList.toggle('on')}});
$('#view').addEventListener('input',e=>{if(e.target.id=='q'){q=e.target.value;$('#res').innerHTML=found()}});
$('#view').addEventListener('change',e=>{if(e.target.id=='cp'){card={part:e.target.value=='all'?'all':+e.target.value,L:null};draw()}});
route();
}
