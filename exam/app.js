// 자격증 학습지 화면(정처기, 투운사, 컴활, 한능검이 함께 씀). 내용은 각 폴더의 data.js
{
const $=s=>document.querySelector(s),E=EXAM,KEY='exam-'+E.id,U=E.parts.flatMap(p=>p.u),pad=EX.L,app=$('#app');
let S={done:{},wrong:{},n:E.per,mk:{}};try{S={...S,...JSON.parse(localStorage.getItem(KEY)||'{}')}}catch{}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch{}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';'),plain=s=>s.replace(/<.+?>/g,''),mix=a=>{a=[...a];for(let i=a.length-1;i;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const today=()=>{const r=U.filter(u=>!S.done[u.n]);return r.length?r.slice(0,S.n):U.slice(-S.n)};
const TABS=[['today','오늘 공부'],['u','강의'],['book','문제집'],['mock','모의시험'],['wrong','틀린 문제'],...(E.sum?[['sum',E.sumT||'공식과 숫자']]:[]),['find','찾기']];
let tab='today',n=today()[0].n,step='c',Q=null,hide=false,term='',mi=null,tick=0;
const pdf=u=>`../${E.id}/pdf/${pad(u.n)}.pdf`;
function chrome(){
 const t=today(),c=U.filter(u=>S.done[u.n]).length,w=Object.keys(S.wrong).length;
 $('#st').textContent=c===U.length?`${U.length}단원을 모두 마쳤어요!`:`오늘 할 분량은 ${t[0].n}${t.length>1?'~'+t[t.length-1].n:''}단원. ${U.length}단원 중 ${c}단원을 끝냈어요.`;
 $('#tabs').innerHTML=TABS.map(([k,l])=>`<a href="#${k==='u'||k==='book'?k+'-'+n:k}"${k===tab?' aria-current="page"':''}>${l}${k==='wrong'&&w?' '+w:''}</a>`).join('');
 const a=tab==='book'?'book':'u',on=tab==='u'||tab==='book',sd=$('#side'),o=sd.firstElementChild,open=o?o.open:innerWidth>860;
 LAN_SIDE(sd,`<details ${open?'open':''}><summary>목차에서 고르기</summary><nav aria-label="목차">${E.parts.map((p,i)=>`<details data-pt="${i}"><summary>${p.t} <small>${p.u.filter(u=>S.done[u.n]).length}/${p.u.length}</small></summary>${p.u.map(u=>`<a href="#${a}-${u.n}"${on&&u.n===n?' aria-current="true"':''}><i class="${S.done[u.n]?'done':''}">${u.n}</i><span>${u.t}</span></a>`).join('')}</details>`).join('')}${E.mocks.length?`<h3>모아 보기</h3>${E.mocks.map((m,i)=>`<a href="#mock-${i+1}"${tab==='mock'&&mi===i?' aria-current="true"':''}><span>${m.t}</span></a>`).join('')}`:''}</nav></details>`,on?n:'');
}
const head=(t,p,x='')=>`<div class="sh2"><div><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div>${x}</div>`;
const qkey=(u,t,i)=>u.n+'.'+t+i;
const qsOf=u=>[...u.b.map((b,i)=>({k:'b',q:b,a:EX.answers(b).map(plain).join(', '),id:qkey(u,'b',i),u})),...u.ox.map((x,i)=>({k:'x',q:x[0],a:x[1],x:x[2],id:qkey(u,'x',i),u})),...(u.sa||[]).map((x,i)=>({k:'w',q:x[0],a:x[1],id:qkey(u,'w',i),u})),...u.q.map((q,i)=>({k:'q',q:q.q,o:q.o,a:q.a,x:q.x,id:qkey(u,'q',i),u}))];
const files=()=>(E.files||[]).map(f=>`<a class="btn" href="files/${f[1]}" download="${f[2]}">${f[0]}</a>`).join('');
const links=()=>E.links?`<p class="fl">${E.links.map(l=>`<a class="btn" href="${l[1]}">${l[0]}</a>`).join('')}</p>`:'';
// 개념 화면은 어느 단원이든 같은 순서: 핵심 개념 → 표로 정리 → 코드로 보기 → 외우기
const lesson=u=>{const t=document.createElement('template');t.innerHTML=u.c;const G={ul:'',table:'',pre:''};let last='ul';
 for(const e of t.content.children){const k=e.tagName==='TABLE'?'table':e.tagName==='PRE'?'pre':'ul';
  if(k==='ul'&&e.tagName==='UL'&&last!=='ul'){const back=[],rest=[];for(const li of e.children)(/^위 /.test(li.textContent)?back:rest).push(li.outerHTML);if(back.length)G[last]+=`<ul>${back.join('')}</ul>`;if(rest.length)G.ul+=`<ul>${rest.join('')}</ul>`}else G[k]+=e.outerHTML;last=k}
 const m=u.m.length||u.f?u.m:u.b.length?[u.b[0].replace(/\[\[(.+?)\]\]/g,'<b>$1</b>')]:(u.sa||[]).length?[`${u.sa[0][0]} <b>${u.sa[0][1]}</b>`]:[];
 return[['핵심 개념',G.ul.replace(/<\/ul><ul>/g,'')],['표로 정리',G.table],['코드로 보기',G.pre],['외우기',m.map(x=>`<p>${x}</p>`).join('')]].filter(x=>x[1]).map(([h,x])=>`<section class="learn${hide?' hd':''}${h==='외우기'?' me':''}"><h3>${h}</h3>${x}</section>`).join('')};
const V={
today(){const t=today(),left=U.filter(u=>!S.done[u.n]).length;app.innerHTML=LAN_START({sub:E.about,items:t.map(u=>({n:u.n,t:u.t,s:u.s?'중요도 '+'★'.repeat(u.s):'',h:'#u-'+u.n,d:S.done[u.n]})),
 per:`<label>하루에 <select id="per">${[1,2,3,4,5,6,8].map(i=>`<option${i===S.n?' selected':''}>${i}</option>`).join('')}</select> 단원씩</label>`,
 parts:E.parts.map(p=>({t:p.t,d:p.u.filter(u=>S.done[u.n]).length,n:p.u.length,h:'#u-'+(p.u.find(u=>!S.done[u.n])||p.u[0]).n})),
 more:links()+(E.files?`<h3>실기 실습 파일</h3><p class="fl">${files()}</p>`:''),
 tip:`<b>시험 안내</b>${E.guide}<p>하루 ${S.n}단원이면 ${Math.ceil(left/S.n)}일 뒤에 한 바퀴를 끝내요. 마무리로 최근 기출을 꼭 풀어 보세요.</p>`})},
u(){const u=U[n-1],p=E.parts.find(p=>p.u.includes(u));
 app.innerHTML=head(`${u.n}. ${u.t}`,`${p.t}${u.s?' · 중요도 '+'★'.repeat(u.s):''}${u.w?' · 2027 추가 단원':''}`)+`<p class="pdfl"><a href="${pdf(u)}" download="${esc(E.name)} ${u.n}단원.pdf">이 단원 PDF 저장</a><a href="#book-${n}">문제집 쪽 보기</a></p><div class="steps"><button data-step="c" aria-pressed="${step==='c'}">개념</button><button data-step="q" aria-pressed="${step==='q'}">문제</button>${step==='c'?`<button data-hide aria-pressed="${hide}">핵심어 가리기</button>`:''}</div>${u.f?`<p class="fp">실습 파일을 받아 직접 해 보면서 공부해요.</p><p class="fl">${files()}</p>`:''}<div id="b"></div>`;
 if(step==='c')$('#b').innerHTML=lesson(u)+`<p class="ac2">${n>1?`<a class="btn" href="#u-${n-1}">이전 단원</a>`:''}<button class="go" data-step="q">문제로 가기</button>${n<U.length?`<a class="btn" href="#u-${n+1}">다음 단원</a>`:''}</p>`;
 else{if(!Q||Q.of!==n)Q={of:n,L:qsOf(u),i:0,ok:0};quiz()}},
book(){const u=U[n-1];app.innerHTML=head(`${u.n}. ${u.t}`,'종이 학습지로 보기',`<a class="btn go" href="${pdf(u)}" download="${esc(E.name)} ${u.n}단원.pdf">이 단원 PDF 저장</a>`)+`<div class="pgs"><div class="z">${EX.unit(E,u)}</div></div><div class="ans"><h3>정답</h3>${EX.card(E,u)}</div><p class="ac2">${n>1?`<a class="btn" href="#book-${n-1}">이전 단원</a>`:''} ${n<U.length?`<a class="btn" href="#book-${n+1}">다음 단원</a>`:''}</p>`;fit()},
mock(){if(mi===null){app.innerHTML=head('모의시험','시간을 재고 풀면 과락인지까지 바로 알려 줘요.')+`<div class="td">${E.mocks.map((m,i)=>`<a href="#mock-${i+1}"><b>${m.t}</b><small>${m.q.length}문항 · ${m.min}분${S.mk[i]?.end?` · 지난번 ${score(m,S.mk[i])}개 맞음`:''}</small></a>`).join('')}</div>`;return}
 const m=E.mocks[mi],r=S.mk[mi]||(S.mk[mi]={a:{},t:0,end:0}),g=!!r.end;let k=0,z=0;
 app.innerHTML=head(m.t,`${m.q.length}문항 · ${m.min}분`)+`<p class="pdfl"><a href="../${E.id}/pdf/mock-${mi+1}.pdf" download="${esc(E.name)} ${m.t}.pdf">모의시험 PDF 저장</a></p>${g?result(m,r):''}<div class="steps mkb">${g?'<button data-mre>다시 풀기</button>':r.t?'<button class="go" data-mend>채점하기</button>':'<button class="go" data-mst>시간 재며 시작</button>'}<span id="mt" role="timer"></span></div>`+m.sec.map(([t,c])=>`<h3>${t}</h3>`+m.q.slice(z,z+=c).map(q=>{const i=k++;return`<div class="mq"><div><b>${i+1}</b> ${q.q}</div><div class="op">${q.o.map((o,j)=>`<button data-m="${i},${j}" aria-pressed="${r.a[i]===j}" class="${g?j===q.a?'ok':r.a[i]===j?'no':'':''}"${g?' disabled':''}>${EX.N[j]} ${o}</button>`).join('')}</div>${g?`<p class="ex">${q.x}</p>`:''}</div>`}).join('')).join('');clock(m,r)},
wrong(){const ids=Object.keys(S.wrong),L=ids.map(id=>{const u=U[parseInt(id)-1];return u&&qsOf(u).find(q=>q.id===id)}).filter(Boolean);app.innerHTML=head('틀린 문제','다시 풀어서 맞히면 목록에서 빠져요.')+'<div id="b"></div>';if(!L.length){$('#b').innerHTML='<p class="em">아직 틀린 문제가 없어요. 문제를 풀다가 틀리면 여기에 모여요.</p>';return}if(!Q||Q.of!=='w')Q={of:'w',L:mix(L).slice(0,20),i:0,ok:0};quiz()},
sum(){app.innerHTML=head(E.sumT||'공식과 숫자','시험 직전에 이것만 다시 보세요.',`<a class="btn go" href="../${E.id}/pdf/sum.pdf" download="${esc(E.name)} ${E.sumT||'공식과 숫자'}.pdf">PDF 저장</a>`)+`<div class="learn">${E.sum}</div>`},
find(){app.innerHTML=head('찾기','개념과 문제에서 모두 찾아요.')+`<input type="search" id="q" placeholder="예: ${E.ph||(E.id==='info'?'결합도, 정규화, RSA':'듀레이션, ISA, 공개매수')}" aria-label="찾을 낱말" value="${esc(term)}"><div id="b"></div>`;hits()}};
const hits=()=>{const w=term.trim().toLowerCase();if(!w){$('#b').innerHTML='';return}const R=[];for(const u of U){const rows=[...u.c.matchAll(/<(li|tr|p)>(.*?)<\/\1>/g)].map(m=>m[2].replace(/<\/t[dh]><t[dh]>/g,' · ')).concat(u.m).filter(x=>plain(x).toLowerCase().includes(w));if(rows.length||u.t.toLowerCase().includes(w))R.push(`<a class="hit" href="#u-${u.n}"><b>${u.n}. ${u.t}</b>${rows.slice(0,3).map(x=>`<p>${plain(x)}</p>`).join('')}</a>`);if(R.length>=60)break}$('#b').innerHTML=R.join('')||'<p class="em">찾는 내용이 없어요. 더 짧은 낱말로 찾아보세요.</p>'};
function quiz(){const B=$('#b'),q=Q.L[Q.i];
 if(!q){const all=Q.L.length;if(Q.of!=='w'){S.done[Q.of]=S.done[Q.of]||1;save();chrome()}const nx=U.find(u=>!S.done[u.n]);
  B.innerHTML=`<div class="em"><div class="score">${Math.round(Q.ok/all*100)}점</div><p>${all}문제 중 ${Q.ok}개 맞았어요. ${Q.ok===all?'완벽해요!':'틀린 문제는 따로 모아 두었어요.'}</p><p><button data-again>다시 풀기</button> ${Q.of!=='w'&&nx?`<a class="btn go" href="#u-${nx.n}">다음 단원으로</a>`:''}</p></div>`;return}
 const d=Q.pick!==undefined,f=(o,i)=>`<button data-p="${i}"${d?' disabled':''} class="${d?i===(q.k==='x'?q.a:q.a)?'ok':i===Q.pick?'no':'':''}">${o}</button>`;
 B.innerHTML=`<div class="qz exg"><p>${Q.i+1} / ${Q.L.length} · ${{b:'빈칸에 들어갈 말은?',x:'맞으면 O, 틀리면 X',w:'답을 떠올려 보세요',q:'알맞은 답을 골라요'}[q.k]}${Q.of==='w'?` · ${q.u.n}단원`:''}</p><div class="bar"><i style="width:${Q.i/Q.L.length*100}%"></i></div><div class="ask">${q.k==='b'?(d?q.q.replace(/\[\[(.+?)\]\]/g,'<mark>$1</mark>'):EX.gap(q.q)):q.q}</div>
 ${'bw'.includes(q.k)?(d?'':'<button class="go" data-p="see">답 보기</button>'):`<div class="op ${q.k}">${q.k==='x'?f('O','O')+f('X','X'):q.o.map(f).join('')}</div>`}
 <div aria-live="polite">${d?`<div class="fb">${'bw'.includes(q.k)?(q.k==='w'?`<div class="wa">${q.a}</div>`:'')+'<strong>생각한 답과 같나요?</strong><button class="go" data-self="1">맞았어요</button> <button data-self="0">틀렸어요</button>':`<strong class="${Q.pick===q.a?'y':''}">${Q.pick===q.a?'맞았어요!':'아쉬워요, 정답은 '+(q.k==='x'?q.a:EX.N[q.a])}</strong>${q.x?`<p>${q.x}</p>`:''}<button class="go" data-next>${Q.i+1<Q.L.length?'다음 문제':'채점하기'}</button>`}</div>`:''}</div></div>`;
 if(d)B.querySelector('.fb button').focus({preventScroll:true})}
const mark=ok=>{const id=Q.L[Q.i].id;if(ok){Q.ok++;if(Q.of==='w')delete S.wrong[id]}else S.wrong[id]=1;save();chrome()},next=()=>{Q.i++;delete Q.pick;quiz()};
const score=(m,r,a=0,b=m.q.length)=>m.q.slice(a,b).filter((q,i)=>r.a[a+i]===q.a).length;
const result=(m,r)=>{let a=0;const R=m.sec.map(([t,c],i)=>{const s=score(m,r,a,a+=c);return[t,s,c,s>=m.cut[i]]}),t=score(m,r),ok=t>=Math.ceil(m.q.length*.6)&&R.every(x=>x[3]);return`<div class="tip"><b>${ok?'합격선을 넘었어요!':'아직 합격선 아래예요'}</b><p>${m.q.length}문항 중 ${t}개 맞았어요. 걸린 시간은 ${Math.max(1,Math.round((r.end-r.t)/6e4))}분이에요.</p>${R.length>1?R.map(x=>`<p>${x[0]}: ${x[1]} / ${x[2]}${x[3]?'':' (과락)'}</p>`).join(''):''}</div>`};
const clock=(m,r)=>{clearInterval(tick);const f=()=>{const e=$('#mt');if(!e)return clearInterval(tick);if(!r.t){e.textContent='';return}const s=((r.end||Date.now())-r.t)/1000|0;e.textContent=`${s/60|0}분 ${String(s%60).padStart(2,'0')}초${s/60>m.min&&!r.end?' (시간 지남)':''}`};f();if(r.t&&!r.end)tick=setInterval(f,1000)};
const fit=()=>document.querySelectorAll('.z').forEach(z=>{const s=z.firstElementChild,f=s.querySelector('.fit');EXFIT(f);s.style.zoom=Math.min(1,z.clientWidth/794)});
const draw=()=>{chrome();V[tab]()};
const route=()=>{const[a,b]=location.hash.slice(1).split('-');tab=TABS.some(t=>t[0]===a)?a:'today';if((tab==='u'||tab==='book')&&U[b-1])n=+b;mi=tab==='mock'&&E.mocks[b-1]?b-1:null;Q=null;step=U[n-1].b.length||U[n-1].ox.length||(U[n-1].sa||[]).length?'c':'q';hide=false;draw();const y=$('.top').getBoundingClientRect().bottom+scrollY;if(scrollY>y)scrollTo(0,y)};
addEventListener('hashchange',route);addEventListener('resize',()=>tab==='book'&&fit());
app.addEventListener('click',e=>{const h=e.target.closest('.hd b');if(h){h.classList.toggle('on');return}
 const b=e.target.closest('button');if(!b)return;const t=b.dataset;
 if(t.step){step=t.step;Q=null;draw()}else if('hide'in t){hide=!hide;draw()}
 else if(t.p!==undefined){const q=Q.L[Q.i];Q.pick=q.k==='q'?+t.p:t.p;if(!'bw'.includes(q.k))mark(Q.pick===q.a);quiz()}
 else if(t.self){mark(t.self==='1');next()}else if('next'in t)next();else if('again'in t){Q=null;draw()}
 else if(t.m){const[i,j]=t.m.split(',').map(Number),r=S.mk[mi];if(!r.t){r.t=Date.now();save();V.mock()}r.a[i]=j;save();app.querySelectorAll(`[data-m^="${i},"]`).forEach(x=>x.setAttribute('aria-pressed',x.dataset.m===t.m))}
 else if('mst'in t){S.mk[mi]={a:S.mk[mi].a,t:Date.now(),end:0};save();V.mock()}
 else if('mend'in t){S.mk[mi].end=Date.now();save();V.mock();scrollTo(0,0)}
 else if('mre'in t){S.mk[mi]={a:{},t:0,end:0};save();V.mock()}});
app.addEventListener('input',e=>{if(e.target.id==='q'){term=e.target.value;hits()}});
app.addEventListener('change',e=>{if(e.target.id==='per'){S.n=+e.target.value;save();draw()}});
$('#dl').onclick=()=>TODAY.save([E.id],{btn:$('#dl'),msg:$('#st')});
route();
}
