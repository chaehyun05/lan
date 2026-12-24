{
const{W,D,S,iso,at,add,now,save,full,first,map,dateOf}=CODE,$=s=>document.querySelector(s),app=$('#app'),esc=s=>String(s).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';');
const DN='일월화수목금토',nice=s=>{const d=at(s);return`${d.getMonth()+1}월 ${d.getDate()}일 ${DN[d.getDay()]}요일`},gap=(a,b)=>Math.round((at(b)-at(a))/864e5);
const TABS=[['today','오늘 할 일'],['cal','일정표'],['plan','8주 계획'],['re','다시 풀 문제']];
let tab='today',sel=now(),ym=now().slice(0,7);
const boj=p=>`<a href="https://www.acmicpc.net/problem/${p[0]}" target="_blank" rel="noopener">${p[0]} ${esc(p[1])}</a>`;
const ck=(attr,on,html,x='')=>`<li class="${on?'ok':''}"><label><input type="checkbox" ${attr}${on?' checked':''}><span>${html}</span></label>${x}</li>`;
const day=i=>{const d=D[i];return`<section class="day"><h3><small>${d.w+1}주 ${i%5+1}일 · ${d.wt}</small>${d.t}</h3><ul class="li">${ck(`data-d="${i}.0"`,S.done[i+'.0'],`개념: ${d.c}`)}${d.p.map((p,k)=>ck(`data-d="${i}.${k+1}"`,S.done[i+'.'+(k+1)],boj(p),S.re.some(r=>r.n===p[0]&&!r.ok)?'<em>다시 풀기에 있어요</em>':`<button data-re="${i}.${k}">다시 풀기</button>`)).join('')}</ul></section>`};
const mine=d=>S.todo.filter(t=>t.d===d),again=d=>S.re.filter(r=>r.d===d);
const listOf=d=>{const m=mine(d),r=again(d);return`${m.length||r.length?`<ul class="li">${r.map(x=>ck(`data-r="${x.id}"`,x.ok,`다시 풀기: ${boj([x.n,x.t])}`)).join('')}${m.map(t=>ck(`data-t="${t.id}"`,t.ok,esc(t.t),`<button data-del="${t.id}" aria-label="${esc(t.t)} 지우기">지우기</button>`)).join('')}</ul>`:''}<form class="add" data-day="${d}"><input name="t" maxlength="80" placeholder="할 일 더하기" aria-label="할 일" required><button class="go">넣기</button></form>`};
const head=(t,p,x='')=>`<div class="sh2"><div><h2>${t}</h2>${p?`<p>${p}</p>`:''}</div>${x}</div>`;
const start=()=>`<div class="tip"><b>언제부터 시작할까요?</b><p>8주 동안 하루에 개념 하나와 문제 두 개를 풀어요. 요일은 나중에도 바꿀 수 있어요.</p>${setup('계획 시작하기')}</div>`;
const setup=b=>`<form id="set"><label>시작하는 날<input type="date" name="d" value="${S.a?now():now()}" required></label><fieldset><legend>공부하는 요일</legend>${[1,2,3,4,5,6,0].map(w=>`<label class="wd"><input type="checkbox" name="w" value="${w}"${S.wd.includes(w)?' checked':''}><span>${DN[w]}</span></label>`).join('')}</fieldset><label>시험 날짜(있으면)<input type="date" name="x" value="${S.test}"></label><button class="go">${b}</button></form>`;
const V={
today(){const t=now(),M=map(),L=M[t]||[],of=dateOf(),late=S.a?D.filter(d=>of[d.i]<t&&!full(d.i)):[],old=[...S.todo.filter(x=>x.d<t&&!x.ok)],oldR=S.re.filter(x=>x.d<t&&!x.ok);
 const nx=Object.keys(M).filter(d=>d>t).sort()[0];
 app.innerHTML=head(nice(t),S.a?`${L.length?`${D[L[0]].w+1}주 ${L[0]%5+1}일째 공부예요.`:first()>=D.length?'8주 계획을 모두 마쳤어요!':'오늘은 계획에 없는 날이에요. 쉬거나 밀린 것을 해요.'}`:'계획을 시작하면 오늘 할 일이 자동으로 채워져요.')+
 (S.a?L.map(day).join(''):start())+`<section class="day"><h3>내 할 일</h3>${listOf(t)}</section>`+
 (late.length?`<section class="day"><h3>밀린 공부 ${late.length}일치</h3>${day(late[0].i).replace('class="day"','class="in1"')}<p><button data-shift>남은 일정을 오늘부터 다시 맞추기</button></p></section>`:'')+
 (old.length||oldR.length?`<section class="day"><h3>지난 할 일</h3><ul class="li">${oldR.map(x=>ck(`data-r="${x.id}"`,0,`다시 풀기: ${boj([x.n,x.t])}`)).join('')}${old.map(x=>ck(`data-t="${x.id}"`,0,`${esc(x.t)} <small>${nice(x.d)}</small>`,`<button data-move="${x.id}">오늘로</button>`)).join('')}</ul></section>`:'')+
 (!L.length&&nx&&S.a?`<p class="nx">다음 공부는 ${nice(nx)}, <b>${D[M[nx][0]].t}</b>이에요.</p>`:'')},
cal(){const[y,m]=ym.split('-').map(Number),f=new Date(y,m-1,1),o=(f.getDay()+6)%7,n=new Date(y,m,0).getDate(),M=map(),t=now();let h='';
 for(let i=0;i<o;i++)h+='<span></span>';
 for(let k=1;k<=n;k++){const d=`${ym}-${String(k).padStart(2,'0')}`,L=M[d]||[],x=mine(d).concat(again(d)),left=x.filter(z=>!z.ok).length;h+=`<button data-c="${d}" class="${d===t?'td':''}${S.test===d?' ts':''}" aria-pressed="${d===sel}" aria-label="${nice(d)}${L.length?', '+D[L[0]].t:''}${x.length?`, 할 일 ${x.length}개`:''}"><b>${k}</b>${S.test===d?'<i class="t">시험</i>':''}${L.map(i=>`<i class="${full(i)?'ok':''}">${D[i].t}</i>`).join('')}${x.length?`<u class="${left?'':'ok'}">할 일 ${x.length}</u>`:''}</button>`}
 app.innerHTML=head(`${y}년 ${m}월`,'',`<div class="mv"><button data-mv="-1">이전 달</button><button data-mv="0">이번 달</button><button data-mv="1">다음 달</button></div>`)+`<div class="cal"><em>월</em><em>화</em><em>수</em><em>목</em><em>금</em><em>토</em><em>일</em>${h}</div><section class="day"><h3>${nice(sel)}</h3>${(M[sel]||[]).map(day).join('').replaceAll('class="day"','class="in1"')}${listOf(sel)}</section>`+(S.a?`<details class="tip"><summary>시작일과 요일 바꾸기</summary><p>아직 안 끝낸 공부부터 새 날짜에 다시 놓아요. 끝낸 기록은 그대로예요.</p>${setup('일정 바꾸기')}</details>`:start())},
plan(){const of=dateOf();app.innerHTML=head('8주 계획','하루에 개념 하나, 문제 두 개. 주마다 한 가지 유형을 익혀요.')+W.map(([w,ds],i)=>{const L=D.slice(i*5,i*5+5),c=L.filter(d=>full(d.i)).length;return`<details class="wk"${i===Math.min(7,first()/5|0)?' open':''}><summary><b>${i+1}주</b> ${w}<small>${c}/5</small></summary>${L.map(d=>(of[d.i]?`<p class="dt">${nice(of[d.i])}</p>`:'')+day(d.i)).join('').replaceAll('class="day"','class="in1"')}</details>`}).join('')},
re(){const L=[...S.re].sort((a,b)=>a.ok-b.ok||(a.d<b.d?-1:1));app.innerHTML=head('다시 풀 문제','틀렸거나 답을 본 문제를 3일 뒤에 다시 풀어요. 맞히면 7일 뒤에 한 번 더 나와요.')+`<form class="add" id="ra"><input name="n" inputmode="numeric" pattern="[0-9]{4,5}" placeholder="백준 번호" aria-label="백준 문제 번호" required><input name="t" maxlength="60" placeholder="문제 이름" aria-label="문제 이름" required><button class="go">3일 뒤에 다시</button></form>`+(L.length?`<ul class="li">${L.map(x=>ck(`data-r="${x.id}"`,x.ok,`${boj([x.n,x.t])} <small>${x.ok?'다시 풀었어요':nice(x.d)}</small>`,`<button data-rdel="${x.id}" aria-label="${esc(x.t)} 지우기">지우기</button>`)).join('')}</ul>`:'<p class="nx">아직 없어요. 문제 옆의 ‘다시 풀기’를 누르면 여기에 모여요.</p>')}};
function chrome(){const c=D.filter(d=>full(d.i)).length,p=D.reduce((a,d)=>a+(S.done[d.i+'.1']?1:0)+(S.done[d.i+'.2']?1:0),0),dd=S.test?gap(now(),S.test):null;
 $('#st').textContent=`${S.a?`40일 중 ${c}일을 끝냈고 문제를 ${p}개 풀었어요.`:'8주 계획과 할 일을 한곳에서 챙겨요.'}${dd!==null&&dd>=0?` 시험까지 ${dd}일 남았어요.`:''}`;
 const r=S.re.filter(x=>!x.ok&&x.d<=now()).length;$('#tabs').innerHTML=TABS.map(([k,l])=>`<a href="#${k}"${k===tab?' aria-current="page"':''}>${l}${k==='re'&&r?' '+r:''}</a>`).join('')}
const draw=()=>{chrome();V[tab]()},id=()=>Date.now().toString(36)+(Math.random()*99|0);
const route=()=>{const h=location.hash.slice(1);tab=TABS.some(t=>t[0]===h)?h:'today';draw()};
const redo=(n,t,k=3)=>S.re.push({id:id(),n,t,d:add(now(),k),ok:0,k});
app.addEventListener('change',e=>{const t=e.target,b=t.dataset;if(t.form)return;
 if(b.d){if(t.checked)S.done[b.d]=1;else delete S.done[b.d];const i=+b.d.split('.')[0];if(full(i))S.on[i]=now();else delete S.on[i]}
 else if(b.t)S.todo.find(x=>x.id===b.t).ok=+t.checked;
 else if(b.r){const r=S.re.find(x=>x.id===b.r);r.ok=+t.checked;const nx=S.re.findIndex(x=>x.from===r.id);if(r.ok&&r.k===3&&nx<0){redo(r.n,r.t,7);S.re.at(-1).from=r.id}else if(!r.ok&&nx>=0&&!S.re[nx].ok)S.re.splice(nx,1)}
 else return;save();const q=['d','t','r'].find(k=>b[k]),v=b[q];draw();app.querySelector(`[data-${q}="${v}"]`)?.focus({preventScroll:true})});
app.addEventListener('submit',e=>{e.preventDefault();const f=e.target,v=new FormData(f);
 if(f.id==='set'){const w=v.getAll('w').map(Number);if(w.length)S.wd=w;S.a={i:first(),d:v.get('d')};S.test=v.get('x')||'';for(const i in S.on)if(+i>=S.a.i)delete S.on[i]}
 else if(f.id==='ra')redo(+v.get('n'),v.get('t').trim());
 else S.todo.push({id:id(),d:f.dataset.day,t:v.get('t').trim(),ok:0});save();draw();if(f.dataset.day)app.querySelector(`form[data-day="${f.dataset.day}"] input`)?.focus({preventScroll:true})});
app.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset;
 if(t.c){sel=t.c;V.cal();app.querySelector(`[data-c="${sel}"]`).focus({preventScroll:true});return}
 if(t.mv){if(t.mv==='0'){ym=now().slice(0,7);sel=now()}else{const[y,m]=ym.split('-').map(Number);ym=iso(new Date(y,m-1+ +t.mv,1)).slice(0,7);sel=ym===now().slice(0,7)?now():ym+'-01'}V.cal();app.querySelector(`[data-mv="${t.mv}"]`).focus();return}
 if(t.re){const[i,k]=t.re.split('.'),p=D[i].p[k];redo(p[0],p[1])}
 else if(t.del)S.todo=S.todo.filter(x=>x.id!==t.del);else if(t.rdel)S.re=S.re.filter(x=>x.id!==t.rdel);
 else if(t.move)S.todo.find(x=>x.id===t.move).d=now();else if('shift'in t)S.a={i:first(),d:now()};else return;save();draw()});
addEventListener('hashchange',route);route();
}
