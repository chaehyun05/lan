// 학습지 쪽 모양. 사이트(미리보기, 퀴즈)와 PDF가 함께 씁니다.
const ICON={
manners:'<path d="M8 22h26v8a11 11 0 0 1-11 11h-4A11 11 0 0 1 8 30zM34 25h4a5 5 0 0 1 0 10h-5M15 8c-3 3 3 5 0 9M22 8c-3 3 3 5 0 9M29 8c-3 3 3 5 0 9"/>',
knowledge:'<circle cx="24" cy="24" r="17"/><path d="M7 24h34M24 7c-11 9-11 25 0 34M24 7c11 9 11 25 0 34"/>',
finance:'<ellipse cx="20" cy="14" rx="12" ry="5"/><path d="M8 14v18c0 3 5 5 12 5s12-2 12-5V14M8 23c0 3 5 5 12 5s12-2 12-5M32 22c5 0 9 2 9 5v8c0 3-4 5-9 5-3 0-6-1-8-3"/>',
law:'<path d="M24 7v33M14 41h20M9 13h30M9 13 4 27h11zM39 13l-6 14h11zM4 27c1 5 10 5 11 0M33 27c1 5 10 5 11 0"/>',
career:'<rect x="6" y="15" width="36" height="25" rx="4"/><path d="M17 15v-5h14v5M6 26h36M21 24h6v6h-6z"/>',
protocol:'<path d="M12 42V7M12 9h24l-6 8 6 8H12M7 42h10"/>',
logic:'<path d="M7 18h9c-3-8 11-8 8 0h9v9c8-3 8 11 0 8v7H7z"/>',
words:'<path d="M7 8h34v24H24L14 41v-9H7zM16 16h12v9M33 14v12"/>'};
const icon=(id,s=44)=>`<svg viewBox="0 0 48 48" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[id]}</svg>`;
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;');
const keyOf=f=>f.match(/\[([^\]]+)\]/)[1];
const hl=f=>esc(f).replace(/\[([^\]]+)\]/,'<mark>$1</mark>');
const plain=f=>f.replace(/[[\]]/g,'');
const gap=(f,h='<i class="gap"></i>')=>esc(f).replace(/\[[^\]]+\]/,h);
// 배우기에 넣는 덧붙임: X 문제는 바른 설명, O 문제는 한 걸음 더
const tip=u=>!u.q||u.q[0]=='Q'?'':u.q[0]=='X'?`<div class="tip"><b>헷갈리기 쉬워요</b> “${esc(u.q[1])}” <em>✕</em> <span>${esc(u.q[2])}</span></div>`:`<div class="tip"><b>한 걸음 더</b> ${esc(u.q[1])}. <span>${esc(u.q[2])}</span></div>`;
// 한자어: 단원에서 처음 나오는 자리에 ‘조식 (朝食)’처럼 붙이고, 맨 아래에 글자마다 뜻과 소리를 적습니다.
const HJ=h=>`<span class="hz" lang="ko">(${h})</span>`;
function learn(u){
  const L=[...u.f],T=u.q&&u.q[0]!='Q'?[...u.q]:null,V=[];let ti=u.t;
  const put=(s,w,k)=>{for(let i=s.indexOf(w);i>=0;i=s.indexOf(w,i+1)){if(/[가-힣\u0001]/.test(s[i-1]||''))continue;let e=i+w.length;const m=s.slice(e).match(/^(하다|하고|한|적)?\]/);if(m&&s.lastIndexOf('[',i)==i-1)e+=m[0].length;if(/[’”]/.test(s[e]||''))e++;if(s[e]=='(')return null;return s.slice(0,e)+' \u0001'+k+'\u0002'+s.slice(e)}return null};
  [...(u.hj||[])].sort((a,b)=>b[0].length-a[0].length).forEach(([w,h])=>{const k=V.push(h)-1;for(let i=0;i<L.length;i++){const x=put(L[i],w,k);if(x){L[i]=x;return}}if(T)for(const i of[1,2]){const x=put(T[i],w,k);if(x){T[i]=x;return}}const x=put(ti,w,k);if(x)ti=x});
  const un=s=>s.replace(/\u0001(\d+)\u0002/g,(_,k)=>HJ(V[k]));
  return{t:un(esc(ti)),f:L.map(f=>un(hl(f))),tip:un(tip({q:T||u.q})),hj:hanja(u.hj)};
}
const hanja=L=>L&&L.length?`<div class="hj"><b>한자 풀이</b>${L.map(([w,h,c])=>`<span><em>${w} <i class="hz" lang="ko">${h}</i></em> ${c.map(x=>x[1]).join(', ')}</span>`).join('')}</div>`:'';
const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const mix=(a,r)=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const unitsOf=B=>B.parts.flatMap(p=>p.u);
// 하루치 문제: {g: 빈칸, q: O·X와 짧은 문제}. 문제 이름(id)은 틀린 문제를 저장할 때 씁니다.
function questions(B,d){
  const r=rng(d.d*7919+B.id.length*31),G=[],Q=[];
  const add=u=>{(u.f||[]).forEach((f,i)=>G.push({id:u.n+'f'+i,k:'g',s:f,a:keyOf(f),hj:u.hj}));if(u.q)Q.push({id:u.n+'q',k:u.q[0]=='Q'?'q':'ox',s:u.q[1],a:u.q[0],x:u.q[2],hj:u.hj})};
  const rows=(u,a,b)=>u.r.slice(a,b).forEach((x,i)=>G.push({id:u.n+'r'+(a+i),k:'g',s:x[1]+' → ['+x[0]+']',a:x[0],row:1}));
  if(d.k=='table'){rows(unitsOf(B).find(u=>u.n==d.u[0]),...d.s);return{g:mix(G,r).slice(0,12),q:[]}}
  if(d.k=='learn'){B.parts[d.p].u.forEach(u=>d.u.includes(u.n)&&add(u));return{g:mix(G,r),q:mix(Q,r)}}
  // 확인 시험: 파트마다 고르게 뽑는다
  const seen=new Set,pick=(L,n)=>{const o=[];for(let i=0;o.length<n&&i<99;i++)for(const l of L){const x=l[i];if(x&&o.length<n&&!seen.has(x.a.length>1?x.a:x.id)){seen.add(x.a.length>1?x.a:x.id);o.push(x)}}return o};
  const by=d.from.map(p=>{G.length=Q.length=0;B.parts[p].u.forEach(u=>{add(u);if(u.r)rows(u,0,u.r.length)});return[mix(G,r),mix(Q,r)]});
  return{g:pick(mix(by,r).map(x=>x[0]),8*d.c),q:pick(mix(by,r).map(x=>x[1]),4*d.c)};
}
function sheet(B,d){
  const P=[],part=B.parts[d.p],{g,q}=questions(B,d),us=part.u.filter(u=>d.u.includes(u.n));
  const top=(t,s)=>`<div class="s-top"><div class="s-day"><b>${d.d}</b>일차</div><div class="s-ti"><small>${esc(B.name)} · ${d.p+1}파트 ${esc(part.t)}</small><h2>${t}</h2></div><div class="s-ic">${icon(B.id,58)}</div></div><div class="s-sub"><span>${s}</span><span>날짜 <i></i>　이름 <i></i></span></div>`;
  const page=(c,h)=>P.push(`<section class="sheet ${c}" style="--c:${B.color}">${h}<p class="s-foot">${esc(B.name)} 학습지<span></span></p></section>`);
  if(d.k=='learn')page('learn',top('배우기','색칠한 말이 핵심이에요. 소리 내어 읽고, 밑줄에 내 말로 한 번 써 보세요.')+`<div class="s-units n${us.length}">${us.map(u=>`<article><b class="s-n">${u.n}</b><div>${(x=>`<h3>${x.t}</h3>`+x.f.map(f=>`<p>${f}</p>`).join('')+x.tip+x.hj)(learn(u))}<div class="s-write"><i></i><i></i></div></div></article>`).join('')}</div>`);
  if(d.k=='table'){const u=us[0];page('learn',top(esc(d.t),'왼쪽을 손으로 가리고 떠올린 다음, 맞히면 칸에 표시하세요.')+`<table class="s-tb${u.r.length<20?' big':''}"><tr><th>${u.h[0]}</th><th>${u.h[1]}</th><th>1번</th><th>2번</th></tr>${u.r.slice(...d.s).map(x=>`<tr><td><b>${esc(x[0])}</b></td><td>${esc(x[1])}</td><td><i></i></td><td><i></i></td></tr>`).join('')}</table>`)}
  const per=d.c||1;
  for(let i=0;i<per;i++){
    const a=per>1||d.k=='test'?g.slice(i*8,i*8+8):g,b=per>1||d.k=='test'?q.slice(i*4,i*4+4):q,r=rng(d.d*13+i),n0=a.length;
    const title=d.k=='test'?esc(d.t)+(per>1?` ${i+1}/${per}`:''):'풀어 보기';
    page('quiz',top(title,'아래 답은 접어 두고 풀어 보세요.')+`<div class="s-fill"><h4>빈칸 채우기${new Set(a.map(x=>x.a)).size<a.length?' <small>두 번 쓰는 말도 있어요</small>':''}</h4><div class="s-bank">${mix([...new Set(a.map(x=>x.a))],r).map(x=>`<span>${esc(x)}</span>`).join('')}</div><ol>${a.map(x=>`<li>${gap(x.s)}</li>`).join('')}</ol>${b.length?`<h4>${b.every(x=>x.k=='ox')?'맞으면 O, 틀리면 X':b.every(x=>x.k=='q')?'생각해서 답하기':'O·X와 생각해서 답하기'}</h4><ol start="${n0+1}">${b.map(x=>`<li class="${x.k}">${esc(x.s)}${x.k=='ox'?'<em>O　X</em>':'<u></u>'}</li>`).join('')}</ol>`:''}<div class="s-memo"><h4>${d.k=='table'?'하나를 골라 문장 만들기':'다시 볼 내용 적기'}</h4>${'<i></i>'.repeat(16)}</div></div><div class="s-ans"><b>정답</b> ${a.map((x,j)=>{const h=x.hj&&x.hj.find(y=>y[0]==x.a);return`<span>${j+1} ${esc(x.a)}${h?' '+HJ(h[1]):''}</span>`}).join(' ')}${b.map((x,j)=>`<p>${n0+j+1} ${x.k=='ox'?`<strong>${x.a}</strong> `:''}${esc(x.x)}</p>`).join('')}</div>`);
  }
  return P;
}
if(typeof module!='undefined')module.exports={sheet,questions,icon,esc,unitsOf,tip,learn,hanja};
