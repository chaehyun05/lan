// 교재(book.js)를 화면과 인쇄에서 함께 그린다.
const RB=s=>s.replace(/\{([^|{}]+)\|([^{}]+)\}/g,'<ruby>$1<rt>$2</rt></ruby>'),RAW=s=>s.replace(/\{([^|{}]+)\|[^{}]+\}/g,'$1');
const escA=s=>s.replace(/&/g,'&amp;').replace(/"/g,'&quot;').replace(/</g,'&lt;');
const jaW=s=>s.replace(/((?:<ruby>.*?<\/ruby>|[\u3040-\u30ff\u4e00-\u9fff々ー〇、。「」～・])+)/g,m=>/[\u3040-\u30ff\u4e00-\u9fff]/.test(m)?`<span lang="ja">${m}</span>`:m);
const T=s=>jaW(RB(s));
const chapterBlocks=(c,o={})=>{const say=(s,slow)=>o.say?`<div class="play"><button class="btn on" data-say="${escA(RAW(s))}">듣기</button><button class="btn" data-say="${escA(RAW(s))}" data-slow="1">천천히</button></div>`:'';let li=0;
 return c.b.map(b=>{switch(b[0]){
  case'>':return `<p class="pp">${T(b[1])}</p>`;
  case'!':return `<p class="nt"><b>주의</b>${T(b[1])}</p>`;
  case'+':return `<div class="tbw"><table class="tb">${b[1].map((r,i)=>`<tr>${r.map(x=>i?`<td>${T(x)}</td>`:`<th>${T(x)}</th>`).join('')}</tr>`).join('')}</table></div>`;
  case'*':return `<div class="pn"><h4>${T(b[1])}</h4><p class="pd">${T(b[2])}</p>${b[3].map(e=>`<div class="xx"><div>${`<span lang="ja" class="jx">${RB(e[0])}</span>`}${e[2]?`<span class="hg">${e[2]}</span>`:''}<span class="ko">${T(e[1])}</span></div>${say(e[0])}</div>`).join('')}</div>`;
  case'T':return `<div class="tx"><h4>읽기 · ${T(b[1])}</h4>${b[2].map(l=>`<div class="tl1"><p lang="ja">${RB(l[0])}</p>${l[2]?`<p class="hg">${l[2]}</p>`:''}<p class="ko">${l[1]}</p></div>`).join('')}${o.say?`<div class="row"><button class="btn on" data-all="${escA(JSON.stringify(b[2].map(l=>[0,RAW(l[0])])))}">전체 듣기</button><button class="btn" data-tog="ko">해석 보기</button></div>`:''}</div>`;
  case'L':{const sp=[...new Set(b[2].map(l=>l[3]))],i=li++;return o.say?`<div class="tx ls1"><h4>듣기 · ${T(b[1])}</h4><p>먼저 대본 없이 두 번 듣고, 문제를 푼 뒤 대본을 확인하세요.</p><div class="row"><button class="btn on" data-all="${escA(JSON.stringify(b[2].map(l=>[sp.indexOf(l[3]),RAW(l[0])])))}">대화 듣기</button><button class="btn" data-stop="1">멈춤</button><button class="btn" data-tog="sc">대본 보기</button></div><div class="sc">${b[2].map(l=>`<div class="tl1"><b>${T(l[3])}</b><p lang="ja">${RB(l[0])}</p>${l[2]?`<p class="hg">${l[2]}</p>`:''}<p class="ko">${l[1]}</p></div>`).join('')}</div></div>`:`<div class="tx"><h4>듣기 · ${T(b[1])}</h4><p>사이트의 이 장에서 ‘대화 듣기’를 누르세요. 대본은 정답 쪽에 있어요.</p></div>`}}}).join('')};
if(typeof module!=='undefined')module.exports={RB,RAW,T,chapterBlocks};
