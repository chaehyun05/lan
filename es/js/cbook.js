// 교재 학습지 쪽 만들기. 내용이 길면 재면서 다음 쪽으로 넘깁니다. 사이트와 tools/build_pdf.py 가 함께 씁니다.
const CBOOK=(()=>{
const K=COURSE,FT='하루 두 장 스페인어';
const hd=(s,side,rec)=>`<header><div class="no sm">${s.id}<small>${side}</small></div><div><h1 style="font-size:17pt">${s.t}</h1><p>${s.c.no>41?'보충 ':''}${s.c.no}장 ${s.c.t}</p></div><div class="rec">${rec.map(r=>`<span>${r[0]}</span><i>${r[1]||''}</i>`).join('')}</div></header>`;
const table=T=>T.length?`<table class="ct">${T.map(r=>`<tr>${r.map(c=>`<td>${c}</td>`).join('')}</tr>`).join('')}</table>`:'';
const read=(r,script)=>r.k==='듣기'&&!script?`<div class="rd"><h3>듣기: ${r.t}</h3><p>사이트의 교재 → ${'이 과'}에서 두 번 들으세요. 대본은 정답 쪽에 있어요.</p></div>`:`<div class="rd"><h3>${r.k}: ${r.t}</h3>${r.x.map(x=>`<p>${x}</p>`).join('')}</div>`;
const mix=(a,n)=>shuf(a,n+3);
const front=s=>{const pr=s.c.p.no<3,L=s.e.length;return[
 `<div class="pt">${s.p}</div>`,table(s.T),...s.R.map(r=>read(r)),
 `<h2>오늘의 문장<span>소리 내어 읽고 ${pr?'따라 쓰세요':'옮겨 쓰세요'}</span></h2>`,
 ...s.e.map(e=>`<div class="ex"><p><b>${e.es}</b> <small>${pr?HAN(e.es)+' · ':''}${e.ko}</small></p><div class="cell">${pr&&e.es.length<46?`<span class="tr">${e.es}</span>`:''}</div><div class="more"></div></div>`),
 `<h2>오늘의 단어</h2>`,`<div class="wl">${s.w.map(w=>`<div><b>${w[0]}</b> <small>${pr?HAN(w[0]):''}</small><br>${w[1]}</div>`).join('')}</div>`].filter(Boolean)};
const wq=s=>mix(s.w,s.i).slice(0,6);
const back=s=>{const rv=K.back(s),ex=mix(s.e,s.i);return[
 rv.length?`<div class="box"><h2>복습 콕<span>앞에서 배운 문장이에요. 스페인어로 쓰세요</span></h2>${rv.map(e=>`<div class="ln"><span>${e.ko}</span><i></i></div>`).join('')}</div>`:'',
 `<h2>1. 앞장을 덮고 빈칸을 채우세요</h2>`,
 ...ex.map((e,i)=>`<div class="fb1"><em>${i+1}</em><span>${e.f.replace(/\[.+?\]/,'<i></i>')} <small>${e.ko}</small></span></div>`),
 `<h2>2. 문제를 풀어 보세요</h2>`,
 ...s.q.map((q,i)=>`<div class="qa ${/(^| )a\) .+ b\) /.test(q[0])?'mc':''}"><p><em>${i+1}</em>${q[0]}</p><i></i></div>`),
 `<h2>3. 단어를 스페인어로 쓰세요</h2>`,`<div class="g2">${wq(s).map(w=>`<div class="ln"><span>${w[1]}</span><i></i></div>`).join('')}</div>`,
 ...(s.m.length?s.m:s.q.length>3?[]:['오늘 배운 말로 내 문장을 두 개 쓰세요.']).map((m,i)=>`<div class="free"><h2>${4+i}. 내 말로 써 보세요</h2><p style="margin-bottom:1mm">${m}</p><div class="lines"></div></div>`)].filter(Boolean)};
const ans=s=>`<div class="ans1 w${s.c.p.no}" id="ca-${s.id}"><h3>${s.id} ${s.t}</h3>${K.back(s).length?`<b>복습</b> ${K.back(s).map(e=>e.es).join(' / ')}<br>`:''}<b>1</b> ${mix(s.e,s.i).map(e=>e.a).join(', ')}<br><b>2</b> ${s.q.map((q,i)=>`${i+1}) ${q[1]}`).join(' ')}<br><b>3</b> ${wq(s).map(w=>w[0]).join(', ')}${s.R.filter(r=>r.k==='듣기').map(r=>`<div class="scr"><b>대본: ${r.t}</b><br>${r.x.join('<br>')}</div>`).join('')}</div>`;

/* 재면서 쪽 나누기: stage 는 .book 안의 보이지 않는 자리 */
let stage;const setStage=e=>stage=e;
const shell=(cls,head)=>`<div class="pg ${cls}">${head}<div class="k col"></div><div class="ft"><span>가</span></div></div>`;
function flow(cls,head,blocks){const out=[];let pg,k,lim;
 const open=()=>{stage.innerHTML=shell(cls,head);pg=stage.firstElementChild;k=pg.querySelector('.k');k.style.flex='none';lim=pg.querySelector('.ft').getBoundingClientRect().top-9};
 const close=()=>{if(k.lastElementChild)k.lastElementChild.classList.add('last');out.push(head+`<div class="col"><div class="k col">${k.innerHTML}</div></div>`)};
 open();blocks.forEach(b=>{k.insertAdjacentHTML('beforeend',b);if(k.getBoundingClientRect().bottom>lim&&k.children.length>1){const x=[k.lastElementChild];x[0].remove();if(k.lastElementChild&&k.lastElementChild.tagName==='H2'){x.unshift(k.lastElementChild);x[0].remove()}close();open();x.forEach(e=>k.append(e))}});close();return out}
function cols(cls,head,items){const out=[];let c,n,lim;
 const open=()=>{stage.innerHTML=`<div class="pg ${cls}">${head(out.length)}<div class="two" style="flex:none"><div></div><div></div></div><div class="ft"><span>가</span></div></div>`;c=stage.querySelectorAll('.two>div');n=0;lim=stage.querySelector('.ft').getBoundingClientRect().top-9};
 const close=()=>out.push({h:head(out.length)+`<div class="two"><div>${c[0].innerHTML}</div><div>${c[1].innerHTML}</div></div>`,ids:[...stage.querySelectorAll('[id^="ca-"]')].map(e=>e.id.slice(3))});
 open();for(const it of items){c[n].insertAdjacentHTML('beforeend',it);if(c[n].lastElementChild.getBoundingClientRect().bottom>lim){const mv=[c[n].lastElementChild];mv[0].remove();const p=c[n].lastElementChild;if(p&&(p.classList.contains('vh')||p.matches('.tl.c'))){mv.unshift(p);p.remove()}if(n===0)n=1;else{close();open()}mv.forEach(e=>c[n].append(e))}}
 close();return out}
const secPages=s=>[...flow('w'+s.c.p.no,hd(s,'앞장',[['날짜'],['시작'],['끝']]),front(s)),...flow('w'+s.c.p.no,hd(s,'뒷장',[['날짜'],['맞은 개수','/ '+(K.back(s).length+s.e.length+s.q.length+wq(s).length)]]),back(s))];
const ansPages=(ss,t)=>cols('w7',()=>`<h1 style="margin-bottom:3mm">${t}</h1><p style="font-size:9pt;margin-bottom:3mm">점(´)과 ¿ ¡ 표시는 처음에는 빠뜨려도 맞은 것으로 해요. 뜻이 통하는 다른 답도 정답이에요.</p>`,ss.map(ans));
const wordItems=cs=>cs.flatMap(c=>{const W=c.s.flatMap(s=>s.w.filter(w=>w[2]));return W.length?[`<div class="vh w${c.p.no}">${c.no}장 ${c.t}</div>`,...W.map(w=>`<div class="wv"><u></u><span><b>${w[0]}</b><small>${HAN(w[0])}</small></span><span>${w[1]}</span></div>`)]:[]});
const wordPages=cs=>cols('w7',()=>`<h1>단어장</h1><p style="margin:1mm 0 2mm;font-size:9.4pt">오른쪽을 가리고 뜻을 말해 보세요. 외운 단어는 네모에 표시해요.</p>`,wordItems(cs));

const ft=(n,x='')=>`<div class="ft"><span>${FT}</span>${x}<span>${n}</span></div>`;
const page=(cls,h,n,o={})=>`<div class="pg ${cls}" ${o.id?`id="${o.id}"`:''}>${h}${o.ix||''}${n?ft(n,o.x):''}</div>`;
// 장 하나: 과마다 쪽 수를 함께 돌려줌
function chapter(c){let H='',n=0;const map={};for(const s of c.s){const p=secPages(s);map[s.id]=[n,p.length];p.forEach(h=>H+=page('w'+c.p.no,h,++n))}
 const A=ansPages(c.s,`${c.no}장 정답`);map.ans={};A.forEach(a=>{a.ids.forEach(i=>map.ans[i]=n);H+=page('w7',a.h,++n)});return{html:H,map,n}}
// 전체 책
function full(){const P=[];const add=(cls,h,o={})=>P.push({cls,h,...o});
 add('cv',BOOK.coverHtml('교재 41장 + 보충 3장<br>첫걸음부터 DELE B1, 의전 스페인어까지'),{id:'c-cover',key:'cover'});
 const at={};const guide=`<h1 style="margin-bottom:3mm">이렇게 공부해요</h1><ol><li><b>한 과가 학습지 한 장</b>(앞장과 뒷장)이에요. 긴 글이 있는 과는 쪽이 더 있어요.</li><li><b>앞장</b>에서 설명을 읽고 문장을 소리 내어 읽으며 써요.</li><li><b>뒷장</b>은 앞장을 덮고 풀어요. ‘복습 콕’에는 1과, 3과, 7과 앞의 문장이 다시 나와요.</li><li>절반도 못 맞혔다면 다음 과로 가지 말고 하루 뒤에 뒷장만 한 번 더 풀어요.</li><li>차례와 오른쪽 색인을 누르면 그 쪽으로 넘어가요.</li></ol><h2 style="margin-top:7mm">추천 순서<span>DELE B1에 필요한 것을 먼저, 의전은 뒤에</span></h2>${K.PATH.rec.map((n,i)=>{const p=K.parts[n-1];return`<a href="#c-${p.ch[0].no}" class="w${n}" style="display:grid;grid-template-columns:12mm 1fr auto;align-items:center;border:.3mm solid var(--c);border-radius:2mm;padding:3mm 4mm;margin-bottom:2mm"><b style="font-size:15pt;color:var(--c)">${i+1}</b><span><b>${n}부 ${p.t}</b><br><small>${p.ch[0].no}~${p.ch[p.ch.length-1].no}장 · 수준 ${p.l}</small></span><span>${p.ch.reduce((a,c)=>a+c.s.length,0)}과</span></a>`}).join('')}<div class="pt" style="margin-top:4mm">하루 한 과씩이면 시험에 필요한 ${K.PATH.rec.slice(0,6).reduce((a,n)=>a+K.parts[n-1].ch.reduce((x,c)=>x+c.s.length,0),0)}과를 약 6개월 반에 마쳐요. 목차 순서대로 1부부터 8부까지 풀어도 괜찮아요.</div>`;
 add('w7',guide,{id:'c-guide',key:'guide'});
 const tocAt=P.length;const tocItems=num=>K.chaps.flatMap(c=>[`<div class="tl c w${c.p.no}"><a href="#c-${c.no}">${c.no}장 ${c.t}</a></div>`,...c.s.map(s=>`<div class="tl s"><a href="#cs-${s.id}">${s.id}. ${s.t}</a><span>${num[s.id]||'000'}</span></div>`)]);
 const toc=n=>cols('w7',()=>`<h1 style="margin-bottom:2mm">차례</h1>`,tocItems(n));const tl=toc({}).length;for(let i=0;i<tl;i++)add('w7','',{key:'toc',id:i?'':'c-toc'});
 BOOK.alphaHtml().forEach((h,i)=>add('w1',h,{key:'abc',id:i?'':'c-abc'}));
 const num={};for(const c of K.chaps)c.s.forEach((s,j)=>secPages(s).forEach((h,i)=>{if(!i)num[s.id]=P.length+1;add('w'+c.p.no,h,{key:c.no,part:c.p.no,id:i?'':'cs-'+s.id,pre:!i&&!j?`<span id="c-${c.no}"></span>`:'',x:`<a href="#ca-${s.id}">${s.id} 정답 보기</a>`})}));
 ansPages(K.secs,'정답').forEach((a,i)=>add('w7',a.h,{key:'ans',id:i?'':'c-ans'}));
 wordPages(K.chaps).forEach((a,i)=>add('w7',a.h,{key:'words',id:i?'':'c-words'}));
 toc(num).forEach((a,i)=>P[tocAt+i].h=a.h);
 const ix=p=>{const a=(k,h,t,w)=>`<a href="#c-${h}" class="w${w} ${p.key===k?'on':''}">${t}</a>`;return`<nav class="ix">${a('toc','toc','차례',0)}${a('abc','abc','ABC',0)}${K.parts.map(q=>q.no===p.part?q.ch.map(c=>a(c.no,c.no,c.no,q.no)).join(''):a('',q.ch[0].no,q.no+'부',q.no)).join('')}${a('ans','ans','정답',0)}${a('words','words','단어',0)}</nav>`};
 return P.map((p,i)=>page(p.cls,(p.pre||'')+p.h,p.key==='cover'?0:i+1,{id:p.id,x:p.x,ix:p.key==='cover'?'':ix(p)})).join('')}
return{setStage,secPages,chapter,full,words:()=>wordPages(K.chaps).map((a,i)=>page('w7',a.h,i+1)).join(''),show:s=>secPages(s).map((h,i)=>page('w'+s.c.p.no,h,i+1)).join('')}})();
