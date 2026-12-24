// 학습지와 정답 모양. 사이트의 ‘문제집’과 tools/build_pdf.py 가 함께 씁니다.
const EX=(()=>{
const N='①②③④⑤',K='㉠㉡㉢㉣㉤',L=n=>String(n).padStart(3,'0');
const gap=s=>s.replace(/\[\[(.+?)\]\]/g,(m,a)=>`<i class="gap" style="width:${Math.min(200,Math.max(76,a.replace(/<.+?>/g,'').length*17+22))}px"></i>`);
const answers=s=>[...s.matchAll(/\[\[(.+?)\]\]/g)].map(m=>m[1]);
const short=o=>o.every(x=>x.replace(/<.+?>/g,'').length<=17);
const opts=q=>`<ol class="${short(q.o)?'two':''}">${q.o.map((o,i)=>`<li><b>${N[i]}</b><span>${o}</span></li>`).join('')}</ol>`;
const step=(t,s)=>`<h3>${t}<small>${s}</small></h3>`;
// 한 단원 = 한 장
const unit=(E,u)=>{const p=E.parts.find(p=>p.u.includes(u));let k=0;
 return`<section class="sh" style="--s:${E.color}"><header><b class="no">${u.n}</b><div><p>${p.t}${u.s?` <em>중요도 ${'★'.repeat(u.s)}${'☆'.repeat(3-u.s)}</em>`:''}${u.w?' <em class="nw">2027 추가</em>':''}</p><h2>${u.t}</h2></div><ul class="rec"><li>날짜</li><li>점수</li></ul></header>
<div class="fit"><div class="core">${u.c}</div>${u.m.map(m=>`<p class="memo"><b>외우기</b><span>${m}</span></p>`).join('')}
${u.b.length?step('빈칸 채우기','핵심을 가리고 써 보세요')+u.b.map(b=>`<p class="ln"><b>${++k}</b><span>${gap(b)}</span></p>`).join(''):''}
${u.ox.length?step('맞으면 O, 틀리면 X','틀린 곳은 바르게 고쳐요')+u.ox.map(x=>`<p class="ln"><b>${++k}</b><span>${x[0]}</span><i class="ox">O&ensp;X</i></p>`).join(''):''}
${(u.sa||[]).length?step(u.f?'직접 해 보고 답 쓰기':'답 쓰기',u.f?'실습 파일에서 해 본 뒤 적으세요':'짧게 써 보세요')+u.sa.map(x=>`<div class="wr${x[1].length>60?' lg':''}"><p class="ln"><b>${++k}</b><span>${x[0]}</span></p><i></i></div>`).join(''):''}
${u.mt.length?step('줄로 잇기','서로 맞는 것끼리')+`<div class="mt">${u.mt.map((m,i)=>`<span>${i+1}. ${m[0]}</span><i>●</i><i>●</i><span>${K[i]} ${u.mt[u.mo[i]][1]}</span>`).join('')}</div>`:''}
${u.q.length?step('실전 문제','하나만 고르세요')+u.q.map(q=>`<div class="mc"><p class="ln"><b>${++k}</b><span>${q.q}</span></p>${opts(q)}</div>`).join(''):''}</div>
<footer>${E.name} 한 장씩<span>${L(u.n)}</span></footer></section>`};
// 정답 카드: 제목 띠 → 빠른 정답 → 번호별 풀이
const card=(E,u)=>{let k=0;const Q=[],X=[];
 if(u.b.length)Q.push(['빈칸',u.b.map(b=>`<b>${++k}</b> <em>${answers(b).join(', ')}</em>`)]);
 if(u.ox.length)Q.push(['O·X',u.ox.map(x=>{k++;if(x[2])X.push([k,x[1],x[2]]);return`<b>${k}</b> <em>${x[1]}</em>`})]);
 (u.sa||[]).forEach(x=>X.push([++k,'',x[1]]));
 if(u.mt.length)Q.push(['잇기',u.mt.map((m,i)=>`<b>${i+1}</b> <em>${K[u.mo.indexOf(i)]}</em>`)]);
 if(u.q.length)Q.push(['실전',u.q.map(q=>{k++;if(q.x)X.push([k,N[q.a],q.x]);return`<b>${k}</b> <em>${N[q.a]}</em>`})]);
 return`<article class="ac" style="--s:${E.color}"><h3><b>${u.n}</b>${u.t}</h3>${Q.length?'<dl>':'<dl hidden>'}${Q.map(q=>`<dt>${q[0]}</dt><dd>${q[1].map(x=>`<span>${x}</span>`).join('')}</dd>`).join('')}</dl>${X.map(x=>`<p><b>${x[0]}</b><span>${x[1]?`<em>${x[1]}</em> `:''}${x[2]}</span></p>`).join('')}</article>`};
const mock=(E,m)=>{let n=0,a=0;return`<section class="mk" style="--s:${E.color}"><header><div><p>${E.full}</p><h2>${m.t}</h2></div><p>${m.q.length}문항 · ${m.min}분<br>맞힌 개수 ______ / ${m.q.length}</p></header>${m.sec.map(([t,c])=>`<h3>${t}</h3>`+m.q.slice(a,a+=c).map(q=>`<div class="mc"><p class="ln"><b>${++n}</b><span>${q.q}</span></p>${opts(q)}</div>`).join('')).join('')}</section>`};
const mockAns=(E,m)=>`<section class="mk ans" style="--s:${E.color}"><header><div><p>${E.full}</p><h2>${m.t} 정답</h2></div></header><div class="grid">${m.q.map((q,i)=>`<span><b>${i+1}</b> <em>${N[q.a]}</em></span>`).join('')}</div><div class="cols">${m.q.map((q,i)=>`<article class="ac"><p><b>${i+1}</b><span><em>${N[q.a]}</em> ${q.x}</span></p></article>`).join('')}</div></section>`;
return{unit,card,mock,mockAns,gap,answers,opts,N,K,L};
})();
if(typeof module!=='undefined')module.exports=EX;
