{
const D=ZH,{L,DR,SG,WK,INI,FIN,RULE,MAP}=D,$=i=>document.getElementById(i),app=$('app');
const SP='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9v6h4l6 5V4L7 9zM16 8.5q3 3.5 0 7l1.5 1.3q4.2-4.8 0-9.6z"/></svg>';
const E=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const shuf=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
// 저장: done{키:점수} weak{문장:1}
let S={done:{},weak:{},hg:true,last:'',known:{},mine:[]};
const KEY='zh-sheet-v1';
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}top_()};
// 소리
let mt;const syn=window.speechSynthesis;
const voice=()=>{const v=(syn?.getVoices()||[]).filter(v=>/^(zh|cmn)/i.test(v.lang)&&!/HK|yue/i.test(v.lang));return v.find(v=>/CN|Hans/i.test(v.lang))||v[0]};
syn?.getVoices();
const said={};const note=t=>{if(said[t])return;said[t]=1;const m=$('msg');m.textContent=t;m.hidden=false;clearTimeout(mt);mt=setTimeout(()=>m.hidden=true,5000)};
const say=(t,slow)=>{if(!syn)return note('이 브라우저에서는 소리를 재생할 수 없어요. 크롬이나 사파리에서 열어 보세요.');const v=voice();syn.cancel();const u=new SpeechSynthesisUtterance(t);u.lang='zh-CN';if(v)u.voice=v;u.rate=slow?.55:.88;syn.speak(u);if(!v)note('소리가 안 나면 휴대폰이나 컴퓨터의 음성(TTS) 설정에서 중국어 음성을 추가해 주세요.')};
const btn=z=>`<span class="pl"><button data-say="${E(z)}" aria-label="${E(z)} 듣기">${SP}</button><button class="sl" data-say="${E(z)}" data-slow="1" aria-label="${E(z)} 천천히 듣기">천천히</button></span>`;
const card=(x,c)=>`<div class="${c}"><div><div class="z" lang="zh-CN">${x.z}</div><div><span class="p">${x.p}</span> <span class="h">${x.h}</span></div><div>${E(x.k)}</div></div>${btn(x.z)}</div>`;
const tip=t=>t.replace(/[\u4e00-\u9fff]+/g,m=>`<span class="z" lang="zh-CN">${m}</span>`);
// 위쪽 진도판
let cur='d1',step=0;const ok=k=>/^(d([1-9]|1\d|20)|w[1-4])$/.test(k);
const today=()=>{for(let i=0;i<4;i++){for(let n=i*5+1;n<=i*5+5;n++)if(S.done['d'+n]==null)return'd'+n;if(S.done['w'+(i+1)]==null)return'w'+(i+1)}return'd1'};
const nm=k=>k[0]==='w'?k[1]+'주 확인 시험':`${k.slice(1)}일 ${L[k.slice(1)-1].t}`,fl=k=>k[0]==='w'?`pdf/test-${k[1]}.pdf`:`pdf/day-${k.slice(1).padStart(2,'0')}.pdf`,wd=i=>[1,2,3,4,5].map(j=>'d'+(i*5+j)).concat('w'+(i+1));
const VS=[['abc','병음표'],['sheet','학습지'],['book','문제집'],['words','단어장'],['cards','회화 카드'],['review','복습'],['hsk','HSK']];
const top_=()=>{const t=today(),n=Object.keys(S.done).length,a=$('dl');a.href=fl(t);a.download=`중국어 ${nm(t)}.pdf`.replace('?','');
 $('st').textContent=n?`오늘 할 분량은 ${nm(t)}. 24장 중 ${n}장을 끝냈어요.`:`오늘 할 분량은 ${nm(t)}. 처음이라면 병음표부터 보세요.`;
 const w=Object.keys(S.weak).length;$('tabs').innerHTML=VS.map(v=>`<a href="#${v[0]==='sheet'?cur:v[0]}" ${v[0]===view||(v[0]==='abc'&&view==='sounds')?'aria-current="page"':''}>${v[1]}${v[0]==='review'&&w?' '+w:''}</a>`).join('');
 const lk=(h,t,on,ic='')=>`<a href="#${h}" ${on?'aria-current="true"':''}>${ic}<span>${t}</span></a>`,pre={book:'book-',words:'words-'}[view]||'',at=view==='sheet'?cur:sec;
 const y=$('side').scrollTop,o=$('side').querySelector('details'),op=o?o.open:innerWidth>860;
 $('side').innerHTML=`<details ${op?'open':''}><summary>목차에서 고르기</summary><nav aria-label="목차"><h3>시작</h3>${view==='book'?lk('book-how','공부 방법, 진도표',sec==='how')+lk('book-abc','병음표',sec==='abc')+lk('book-prep','성조와 발음',sec==='prep'):lk('abc','병음표',view==='abc')+lk('sounds','성조와 발음',view==='sounds')}${WK.map((w,i)=>`<h3>${i+1}주 ${w}</h3>`+wd(i).filter(k=>view!=='words'||k[0]==='d').map(k=>lk(pre+k,k[0]==='w'?'확인 시험':L[k.slice(1)-1].t,k===at,`<i class="${S.done[k]!=null?'done':''}" ${S.done[k]!=null?`title="${+S.done[k]}점"`:''}>${k[0]==='w'?'✓':k.slice(1)}</i>`)).join('')).join('')}<h3>모아 보기</h3>${view==='book'?[['signs','간판'],['words','단어장'],['ans','정답'],['cards','회화 카드']].map(x=>lk('book-'+x[0],x[1],sec===x[0])).join(''):lk('words','단어장 전체',view==='words'&&!sec)+lk('words-mine','내가 추가한 단어',sec==='mine')+lk('cards','회화 카드',view==='cards')}</nav></details>`;$('side').scrollTop=y;
 document.body.classList.toggle('nohg',!S.hg)};
let sec='',app_=0;
let view='sheet';
const head=(t,p,k)=>`<div class="sh"><div><h2>${t}</h2><p>${p}</p></div>${k&&S.done[k]!=null?`<div class="score" aria-label="최고 점수">${S.done[k]}점</div>`:''}</div>`;
const pdfl=k=>`<p class="pdfl"><a href="${fl(k)}" download="중국어 ${nm(k).replace('?','')}.pdf">이 장 PDF 저장</a><a href="#book-${k}">문제집 쪽 보기</a></p>`;
const hgbox=()=>`<label for="hg"><input type="checkbox" id="hg" ${S.hg?'checked':''}>한글 발음 보기</label>`;
// 학습지
const sheet=()=>{const n=+cur.slice(1);
 if(cur[0]==='w'){app.innerHTML=head(`${n}주 확인 시험`,'이번 주에 배운 것만 12문제 나와요.',cur)+pdfl(cur)+`<div class="steps">${['시험 보기','바꿔 말하기'].map((t,i)=>`<button data-step="${i}" class="${i===step?'on':''}">${t}</button>`).join('')}${hgbox()}</div><div id="body"></div>`;step===1?drill(n-1):quiz(make(L.slice(n*5-5,n*5),12),cur);return}
 const l=L[n-1];app.innerHTML=head(`${n}일 ${l.t}`,l.g,cur)+pdfl(cur)+`<div class="steps">${['듣고 따라 하기','문제 풀기','대화하기'].map((t,i)=>`<button data-step="${i}" class="${i===step?'on':''}">${t}</button>`).join('')}${hgbox()}</div><div id="body"></div>`;
 if(step===0)$('body').innerHTML=`<h3>핵심 문장: 듣고 3번씩 따라 말하기</h3><div class="ws" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,420px),1fr))">${l.s.map(x=>card(x,'s')).join('')}</div><h3>단어</h3><div class="ws">${l.w.map(x=>card(x,'w')).join('')}</div><div class="tip"><b>한 줄 팁</b> ${tip(l.tip)}</div><p style="margin-top:22px"><button class="go" data-step="1">다 읽었어요, 문제 풀기</button></p>`;
 else if(step===1)quiz(make([l],10),cur);else talk(l)};
// 문제 만들기
const allS=L.flatMap(l=>l.s),allW=L.flatMap(l=>l.w),byZ={};[...allW,...allS].forEach(x=>byZ[x.z]=x);
const pick3=(x,pool,f)=>{const seen=new Set([x[f],...(f==='k'?[x.k]:[])]),o=[];for(const y of shuf(pool)){if(y.z===x.z||y.k===x.k||seen.has(y[f]))continue;seen.add(y[f]);o.push(y);if(o.length===3)break}return shuf([x,...o])};
const q1=(x,t)=>{const long=x.t.length>2||/[。！？]/.test(x.z),pool=long?allS:allW,near=L.filter(l=>l.s.includes(x)||l.w.includes(x)).flatMap(l=>long?l.s:l.w),p=near.length>5?near:[...pool];
 if(t==='order'&&long&&x.t.length>2&&!/慢|打包/.test(x.z))return{t:'order',x};return{t:t==='order'?'say':t,x,o:pick3(x,p.length>3?p:pool,t==='listen'||t==='read'?'k':'z')}};
const make=(ls,n)=>{const s=shuf(ls.flatMap(l=>l.s)),w=shuf(ls.flatMap(l=>l.w)),ty=['listen','read','say','order'],o=[];const m=Math.min(s.length,Math.ceil(n*.6));s.slice(0,m).forEach((x,i)=>o.push(q1(x,['order','listen','say'][i%3])));w.slice(0,n-m).forEach((x,i)=>o.push(q1(x,['listen','say','read'][i%3])));return shuf(o)};
let Q;const quiz=(qs,key)=>{Q={qs,i:0,ok:0,key};ask()};
const ask=()=>{const B=$('body');if(Q.i>=Q.qs.length)return fin();const {t,x,o}=Q.qs[Q.i];Q.did=false;
 const ko={listen:'듣고 뜻을 골라요',read:'무슨 뜻일까요?',say:'중국어로 뭐라고 할까요?',order:'순서대로 눌러 문장을 만들어요'}[t];
 let h=`<div class="q"><p>${Q.i+1} / ${Q.qs.length} · ${ko}</p><div class="bar"><i style="width:${Q.i/Q.qs.length*100}%"></i></div>`;
 if(t==='listen')h+=`<button class="big" data-say="${E(x.z)}" aria-label="문제 듣기">${SP}</button><p id="hint" style="margin-bottom:14px"><button data-hint="1">소리 대신 글자 보기</button></p>`;
 else if(t==='read')h+=`<div class="ask z" lang="zh-CN">${x.z}</div><p class="p" style="margin:-12px 0 16px">${x.p}</p>`;else h+=`<div class="ask">${E(x.k)}</div>`;
 if(t==='order'){let ix;do ix=shuf(x.t.map((_,i)=>i));while(ix.every((v,i)=>v===i));Q.ix=ix;Q.got=[];h+='<div class="tl" id="ta"></div><div class="tl b" id="tb"></div>'}
 else h+='<div class="op">'+o.map((y,i)=>`<button data-op="${i}">${t==='say'?`<span class="z" lang="zh-CN">${y.z}</span><span class="p">${y.p}</span>`:E(y.k)}</button>`).join('')+'</div>';
 B.innerHTML=h+'<div id="fb" aria-live="polite"></div></div>';if(t==='order')tiles();else if(t==='listen'&&Q.i)say(x.z)};
const tiles=()=>{const {x}=Q.qs[Q.i],T=(i,a)=>`<button data-t${a}="${i}" ${Q.did?'disabled':''}><span class="z" lang="zh-CN">${x.t[i].replace(/[。！？]$/,'')}</span><span class="p">${x.tp[i]}</span></button>`;$('ta').innerHTML=Q.got.map(i=>T(i,'a')).join('');$('tb').innerHTML=Q.ix.filter(i=>!Q.got.includes(i)).map(i=>T(i,'b')).join('')};
const judge=good=>{const {x}=Q.qs[Q.i];Q.did=true;if(good){Q.ok++;if(Q.key==='review')delete S.weak[x.z]}else S.weak[x.z]=1;save();say(x.z);
 $('fb').innerHTML=`<div class="fb"><strong class="${good?'y':''}">${good?'맞았어요!':'아쉬워요, 정답은'}</strong><div class="z" lang="zh-CN">${x.z}</div><div><span class="p">${x.p}</span> <span class="h">${x.h}</span></div><div>${E(x.k)}</div><button class="go" data-next="1">${Q.i+1<Q.qs.length?'다음 문제':'채점하기'}</button></div>`;$('fb').querySelector('button').focus({preventScroll:true});$('fb').scrollIntoView({block:'nearest'})};
const fin=()=>{const sc=Math.round(Q.ok/Q.qs.length*100);if(Q.key!=='review'){S.done[Q.key]=Math.max(S.done[Q.key]||0,sc)}save();
 $('body').innerHTML=`<div class="em"><div class="score" style="display:inline-block;font-size:52px;margin:10px">${sc}점</div><p>${Q.qs.length}문제 중 ${Q.ok}개 맞았어요. ${sc===100?'완벽해요!':'틀린 문장은 복습에 모아 두었어요.'}</p><div class="steps" style="justify-content:center"><button data-again="1">다시 풀기</button>${Q.key[0]==='d'?'<button class="go" data-step="2">대화하러 가기</button>':Q.key==='review'?'':'<button class="go" data-step="1">바꿔 말하기</button>'}</div></div>`;
};
// 대화
let T;const talk=l=>{T={l,i:1,open:{}};dt()};
const dt=()=>{const {l,i}=T,end=i>=l.d.length&&(l.d[i-1].a!=='나'||T.open[i-1]);
 $('body').innerHTML='<div class="tk">'+l.d.slice(0,i).map((x,j)=>x.a!=='나'?`<div><small>${x.a}</small><div class="z" lang="zh-CN">${x.z}</div><div><span class="p">${x.p}</span> <span class="h">${x.h}</span></div><div>${E(x.k)}</div><div class="row">${btn(x.z)}</div></div>`:`<div class="me"><small>나</small><div>${E(x.k)}</div>${T.open[j]?`<div class="z" lang="zh-CN">${x.z}</div><div><span class="p">${x.p}</span> <span class="h">${x.h}</span></div><div class="row">${btn(x.z)}</div>`:`<div class="row"><button class="go" data-open="${j}">소리 내어 말했어요, 확인</button></div>`}</div>`).join('')+'</div>'
 +`<p style="text-align:center;margin-top:22px">${end?`<button data-talk="1">처음부터 다시</button> ${nextK()?`<button class="go" data-go="${nextK()}">다음 장으로</button>`:''}`:(l.d[i-1].a!=='나'||T.open[i-1])?'<button class="go" data-turn="1">다음 말</button>':'중국어로 먼저 말해 본 다음 눌러요.'}</p>`};
const nextK=()=>{const n=+cur.slice(1);return cur[0]==='w'?(n<4?'d'+(n*5+1):''):n%5?'d'+(n+1):'w'+n/5};
// 바꿔 말하기
const drill=w=>{$('body').innerHTML='<h3>틀은 그대로, 단어만 바꿔 눌러 보세요</h3>'+DR[w].map((d,i)=>`<div class="dr" id="dr${i}"></div>`).join('');DR[w].forEach((_,i)=>dd(w,i,0))};
const dd=(w,i,j)=>{const x=DR[w][i][j];$('dr'+i).innerHTML=`<div style="justify-content:space-between;align-items:center;margin:0"><span><span class="z" lang="zh-CN">${x.z}</span><br><span class="p">${x.p}</span> <span class="h">${x.h}</span><br>${E(x.k)}</span>${btn(x.z)}</div><div>${DR[w][i].map((y,k)=>`<button data-dr="${w},${i},${k}" class="${k===j?'on':''}"><span class="z" lang="zh-CN">${y.w}</span></button>`).join('')}</div>`};
// 발음
const TN=[['1성','mā','妈','높고 평평하게. “솔” 음을 유지해요.','M8 14H92'],['2성','má','麻','아래에서 위로. 놀라서 “뭐?” 할 때처럼.','M8 60L92 12'],['3성','mǎ','马','낮게 눌렀다가 살짝 올려요.','M8 38Q38 92 54 70T92 28'],['4성','mà','骂','위에서 아래로 뚝. 단호하게 “야!” 하듯.','M8 10L92 76']];
const SN=[['zh ch sh r','혀끝을 말아 올려 입천장 가까이 대고 내요.','这|吃|是|热'],['z c s','혀끝을 앞니 뒤에 대고 “ㅉ, ㅊ, ㅆ”.','再|菜|三'],['j q x','입꼬리를 옆으로 당기고 “지, 치, 시”.','见|请|谢'],['f','윗니를 아랫입술에 대요. 영어 f와 같아요.','饭|服'],['r','ㄹ이 아니에요. 혀를 만 채로 “르”와 “즈” 사이.','人|肉'],['ü','입술을 “우”로 고정하고 “이” 소리를 내요.','女|去'],['e','“에”가 아니라 “으어”에 가까워요.','喝|车'],['n / ng','n은 혀끝을 붙여 끝내고, ng는 콧소리로 끝내요.','饭|放']];
const sounds=()=>{app.innerHTML=head('발음부터 잡기','높낮이(성조)가 다르면 다른 단어가 돼요. 눌러서 듣고 따라 해 보세요.')+`<h3>성조 네 가지</h3><div class="tn">${TN.map(t=>`<button data-say="${t[2]}"><b>${t[0]}</b> <span class="p">${t[1]}</span><svg viewBox="0 0 100 86" aria-hidden="true"><path d="M4 4H96M4 24H96M4 44H96M4 64H96M4 84H96" stroke="var(--line)"/><path d="${t[4]}" fill="none" stroke="var(--r)" stroke-width="7" stroke-linecap="round"/></svg>${t[3]}</button>`).join('')}</div><div class="tip"><b>성조 표시가 없으면 경성</b> 짧고 가볍게 붙여요. 그리고 3성이 연달아 나오면 앞의 3성은 2성처럼 읽어요. <span class="z">你好</span>는 <span class="p">nǐ hǎo</span>라고 쓰고 <span class="p">ní hǎo</span>처럼 말해요.</div><h3>한국어에 없는 소리</h3><div class="ws">${SN.map(s=>`<div class="w" style="grid-template-columns:1fr"><div><span class="p" style="font-size:24px">${s[0]}</span><p>${s[1]}</p><div class="row" style="display:flex;gap:6px;margin-top:6px">${s[2].split('|').map(z=>`<button data-say="${z}" aria-label="${z} 듣기"><span class="z" style="font-size:22px" lang="zh-CN">${z}</span> <span class="p">${D.PY[z]}</span></button>`).join('')}</div></div></div>`).join('')}</div>`};
const review=()=>{const w=Object.keys(S.weak).filter(z=>byZ[z]);app.innerHTML=head('틀린 문장 복습','한 번 틀린 문장이 여기 모여요. 다시 맞히면 사라져요.')+'<div class="steps"></div><div id="body"></div>';
 $('body').innerHTML=w.length?`<p><button class="go" data-rv="1">${w.length>10?10:w.length}문제 풀기</button></p><div class="ws">${w.map(z=>card(byZ[z],'w')).join('')}</div>`:`<div class="em"><h3>복습할 문장이 없어요</h3><p>학습지에서 문제를 풀면 틀린 문장이 여기에 모여요.</p><button class="go" data-go="${today()}">학습지 풀러 가기</button></div>`};
let term='';const CS=[...L.flatMap(l=>l.s.map(x=>({...x,c:l.t}))),...SG.map(x=>({...x,c:'간판'}))];
const cards=()=>{app.innerHTML=head('회화 카드','여행지에서 바로 찾아 들려주거나, 크게 띄워 보여 주세요.')+`<label for="sr" style="position:absolute;clip-path:inset(50%)">검색</label><input class="sr" id="sr" type="search" placeholder="예: 화장실, 계산, 고수" value="${E(term)}"><div id="cl"></div>`;cl()};
const cl=()=>{const t=term.trim().toLowerCase(),r=CS.filter(x=>!t||(x.k+x.z+x.c+x.p).toLowerCase().includes(t));let h='',c='';for(const x of r){if(x.c!==c){h+=(c?'</div>':'')+`<h3>${x.c}</h3><div class="ws">`;c=x.c}h+=card(x,'w').replace(/<\/div>$/,`<button class="show" data-show="${CS.indexOf(x)}">크게 보여 주기</button></div>`)}$('cl').innerHTML=r.length?h+'</div>':'<div class="em"><p>찾는 문장이 없어요. 더 짧은 단어로 찾아보세요.</p></div>'};
const show=x=>{const d=$('dlg');d.innerHTML=`<p>${E(x.k)}</p><div class="z" lang="zh-CN">${x.z}</div><p><span class="p">${x.p}</span> <span class="h">${x.h}</span></p><div class="row"><button data-say="${E(x.z)}">소리 듣기</button><button data-close="1">닫기</button></div>`;d.showModal()};
const RM=[['1권 여행 중국어','4주','지금 이 과정. 발음, 기본 어순, 여행 회화',D.N,'d1'],['2권 HSK 1·2급','8주','시간·장소·이유 말하기, 了 过 比 기초',500],['3권 HSK 3급','10주','把 구문, 정도·결과 보어, 짧은 글 읽기',1000],['4권 HSK 4급 (상)','10주','접속사, 듣기 속도 올리기',1500],['5권 HSK 4급 (하)','10주','추상 어휘, 긴 글 독해, 문장 쓰기',2000],['실전 모의고사','6주','새 형식 모의고사, 틀린 유형 보충',2000]];
const hsk=()=>{const n=Object.keys(S.done).filter(k=>k[0]==='d').length;app.innerHTML=head('HSK 4급까지 가는 길','하루 30~40분, 주 5일이면 약 1년(48주)을 잡아요.')+`<div class="gl">${[['2,000','누적 단어'],['1,096','읽는 한자'],['400','손으로 쓰는 한자'],['339','누적 문법 항목']].map(g=>`<div><b>${g[0]}</b>${g[1]}</div>`).join('')}</div><p style="max-width:70ch">2025년 11월에 발표된 새 대강(HSK 3.0)의 4급 기준이에요. 정기 시험은 2026년 12월 13일부터 이 기준으로 바뀌었어요. 교재를 살 때는 예전 4급(1,200단어)용이 아닌지 확인하세요.</p><h3>단계별 계획 (막대는 누적 단어 수)</h3>${RM.map((m,i)=>`<div class="rm"><div><b>${m[0]}</b><br>${m[1]}</div><div><div class="rb"><i style="width:${m[3]/20}%"></i><em>${i===5?'복습':(i?'':'약 ')+m[3].toLocaleString()+'개'}</em></div>${tip(m[2])}${i?'':` · 20일 중 ${n}일 끝냄`}</div></div>`).join('')}<p style="margin-top:22px"><button class="go" data-go="${today()}">1권 이어서 하기</button></p>`};
const toTop=()=>{const y=$('tabs').getBoundingClientRect().top+scrollY;if(scrollY>y)scrollTo(0,y)};
const tbl=(g)=>g.map(([a,l])=>`<h3>${a}</h3><div class="ab">${l.map(x=>`<button data-say="${x.z}" aria-label="${x.s}, 예: ${x.k} 듣기"><b class="p">${x.s}</b><span class="h">${x.h}</span><span><span class="z" lang="zh-CN">${x.z}</span> <span class="p">${x.p}</span></span><small>${x.k}</small></button>`).join('')}</div>`).join('');
const abc=()=>{app.innerHTML=head('병음표: 중국어의 알파벳','한자 소리를 알파벳으로 적은 거예요. 누르면 예시 글자를 읽어 줘요.')+`<p class="pdfl"><a href="pdf/chinese-pinyin.pdf" download="중국어 병음표.pdf">병음표 PDF 저장</a><a href="#sounds">성조와 발음 보기</a></p><h2 class="sub">성모: 자음 21개</h2>${tbl(INI)}<h2 class="sub">운모: 모음 36개</h2>${tbl(FIN)}<div class="tip"><b>헷갈리는 표기</b><ol>${RULE.map(x=>`<li>${tip(x)}</li>`).join('')}</ol></div>`};
// 단어장
let wq='',wf='all',hd='',fc=null;const WL=L.flatMap(l=>l.w.map(x=>({...x,n:l.n})));
const mine=()=>S.mine.map((m,i)=>({z:m.z,p:m.p,k:m.k,h:'',n:0,i}));
const wrow=x=>`<div class="wr" data-row><div class="f"><span class="z" lang="zh-CN">${E(x.z)}</span> <span class="p">${E(x.p)}</span> <span class="h">${E(x.h)}</span></div><div class="g">${E(x.k)}</div><span class="pl"><button data-say="${E(x.z)}" aria-label="${E(x.z)} 듣기">${SP}</button><button class="kn" data-kn="${E(x.z)}" aria-pressed="${!!S.known[x.z]}">${S.known[x.z]?'외웠어요':'외우기'}</button>${x.n?'':`<button class="kn" data-rm="${x.i}" aria-label="${E(x.z)} 삭제">삭제</button>`}</span></div>`;
const wsel=()=>[...WL,...mine()].filter(x=>(wf==='all'||(wf==='no'&&!S.known[x.z])||(wf==='mine'&&!x.n)||(wf[0]==='w'&&x.n&&Math.ceil(x.n/5)===+wf[1]))&&(!wq||(x.z+x.p+x.k+x.h).toLowerCase().includes(wq.toLowerCase())));
const words=()=>{const kn=WL.filter(x=>S.known[x.z]).length;app.innerHTML=head('단어장',`1권 단어 ${WL.length}개 중 <span id="kc">${kn}</span>개를 외웠어요.`)+`<p class="pdfl"><a href="pdf/chinese-words.pdf" download="중국어 단어장.pdf">단어장 PDF 저장</a></p><div class="steps"><label for="wf" class="vh">범위</label><select id="wf">${[['all','전체'],...WK.map((w,i)=>['w'+(i+1),`${i+1}주 ${w}`]),['no','아직 못 외운 것'],['mine','내가 추가한 단어']].map(o=>`<option value="${o[0]}" ${o[0]===wf?'selected':''}>${o[1]}</option>`).join('')}</select><button data-hd="k" aria-pressed="${hd==='k'}">뜻 가리기</button><button data-hd="z" aria-pressed="${hd==='z'}">중국어 가리기</button><button class="go" data-fc="1">카드로 외우기</button></div><label for="wq" class="vh">단어 검색</label><input class="sr" id="wq" type="search" placeholder="뜻, 한자, 병음으로 찾기" value="${E(wq)}"><div id="wl"></div><section id="s-mine"><h3>단어 추가하기</h3><form id="add"><label for="az" class="vh">한자</label><input id="az" placeholder="한자 (예: 朋友)" required maxlength="30"><label for="ap" class="vh">병음</label><input id="ap" placeholder="병음 (예: péngyou)" maxlength="60"><label for="ak" class="vh">뜻</label><input id="ak" placeholder="뜻 (예: 친구)" required maxlength="60"><button class="go">추가</button></form></section>`;wl()};
const wl=()=>{const r=wsel();let h='',c=-1;for(const x of r){if(x.n!==c){h+=(c<0?'':'</div></section>')+`<section id="s-${x.n?'d'+x.n:'my'}"><h3>${x.n?`${x.n}일 ${L[x.n-1].t}`:'내가 추가한 단어'}</h3><div class="wg">`;c=x.n}h+=wrow(x)}$('wl').className=hd?'hd-'+hd:'';$('wl').innerHTML=r.length?h+'</div></section>':`<div class="em"><p>${wf==='mine'&&!wq?'아직 추가한 단어가 없어요. 아래에서 넣어 보세요.':wf==='no'&&!wq?'모두 외웠어요!':'찾는 단어가 없어요.'}</p></div>`};
const card_=()=>{const {a,i,o}=fc;if(i>=a.length){app.innerHTML=`<div class="em"><h2>${a.length}개를 다 봤어요</h2><p>‘외웠어요’를 누른 단어는 단어장에 표시돼요.</p><button class="go" data-go2="words">단어장으로</button></div>`;return}const x=a[i];app.innerHTML=`<div class="q"><p>${i+1} / ${a.length}</p><div class="bar"><i style="width:${i/a.length*100}%"></i></div><button class="fc" data-flip="1">${o?`<span class="z" lang="zh-CN">${E(x.z)}</span><span class="p">${E(x.p)}</span><b>${E(x.k)}</b>`:`<span class="z" lang="zh-CN">${E(x.z)}</span><span>눌러서 뜻 보기</span>`}</button><div class="steps" style="justify-content:center"><button data-say="${E(x.z)}">소리 듣기</button><button data-fn="0">아직이에요</button><button class="go" data-fn="1">외웠어요</button><button data-go2="words">그만하기</button></div></div>`};
// 문제집
const PG={how:[1],...MAP},opt=(s)=>L.map(l=>`<option value="${l.n}" ${l.n===s?'selected':''}>${l.n}일 ${l.t}</option>`).join('');
const book=()=>{const t=today(),n=t[0]==='d'?+t.slice(1):t[1]*5,F=[[fl(t),`오늘 분량: ${nm(t)}`,`중국어 ${nm(t).replace('?','')}.pdf`,1],['pdf/chinese-full.pdf','전체 64쪽','여행중국어 문제집 전체.pdf',1],['pdf/chinese-pinyin.pdf','병음표와 발음','중국어 병음표.pdf'],['pdf/chinese-words.pdf','단어장','중국어 단어장.pdf'],['pdf/chinese-cards.pdf','회화 카드','중국어 회화 카드.pdf']];
 app.innerHTML=head('문제집','목차를 누르면 그 쪽으로 바로 가요.')+`<h3>PDF 저장</h3><div class="steps">${F.map(f=>`<a class="btn${f[3]?' go':''}" href="${f[0]}" download="${f[2]}">${f[1]}</a>`).join('')}</div><form id="mk"><b>원하는 만큼 만들기</b><label for="m1" class="vh">시작 날</label><select id="m1">${opt(n)}</select><span>부터</span><label for="m2" class="vh">끝 날</label><select id="m2">${opt(Math.min(20,n+4-(n-1)%5))}</select><span>까지</span><label for="ma"><input type="checkbox" id="ma" checked>정답 넣기</label><button class="go" id="mb">PDF 만들기</button><p id="ms" role="status"></p></form><div class="pgs">${Array.from({length:MAP.n},(_,i)=>`<img id="pg${i}" src="pages/${String(i+1).padStart(2,'0')}.webp" width="827" height="1170" loading="lazy" alt="문제집 ${i+1}쪽">`).join('')}</div>`};
const lib=()=>window.PDFLib?Promise.resolve():new Promise((ok,no)=>{const s=document.createElement('script');s.src='js/pdf-lib.min.js';s.onload=ok;s.onerror=no;document.head.append(s)});
const make_=async()=>{let a=+$('m1').value,b=+$('m2').value;if(a>b)[a,b]=[b,a];const an=$('ma').checked,ms=$('ms'),mb=$('mb');mb.disabled=true;ms.textContent='만드는 중이에요.';
 try{await lib();const {PDFDocument}=PDFLib,out=await PDFDocument.create(),ks=[];for(let n=a;n<=b;n++){ks.push('d'+n);if(n%5===0&&a<=n-4)ks.push('w'+n/5)}
  const tail=[];for(let i=0;i<ks.length;i++){const q=await fetch(fl(ks[i]));if(!q.ok)throw 0;const d=await PDFDocument.load(await q.arrayBuffer()),g=await out.copyPages(d,d.getPageIndices());out.addPage(g[0]);out.addPage(g[1]);if(an)tail.push(g[2]);if(ms.isConnected)ms.textContent=`${ks.length}장 중 ${i+1}장을 넣었어요.`}
  tail.forEach(g=>out.addPage(g));const u=URL.createObjectURL(new Blob([await out.save()],{type:'application/pdf'})),l=document.createElement('a');l.href=u;l.download=a===b?`중국어 ${a}일.pdf`:`중국어 ${a}-${b}일.pdf`;document.body.append(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(u),6e4);ms.textContent=`${out.getPageCount()}쪽짜리 PDF를 저장했어요.`+(ks.some(k=>k[0]==='w')?' 주간 시험도 넣었어요.':'')}
 catch(e){ms.textContent='PDF를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.'}mb.disabled=false};
const jump=id=>requestAnimationFrame(()=>$(id)?.scrollIntoView({block:'start'}));
const V={sheet,sounds,review,cards,hsk,abc,words,book};let first=true;
const route=()=>{let h=location.hash.slice(1);syn?.cancel();const m=h.match(/^(book|words)-(\w+)$/),pv=view;sec='';
 if(m){view=m[1];sec=m[2]}else if(V[h]&&h!=='sheet')view=h;else{const k=ok(h)?h:(first&&!Object.keys(S.done).length&&!S.last?'':S.last||today());if(!k)view='abc';else{view='sheet';if(k!==cur)step=0;cur=k;if(S.last!==k){S.last=k;save()}}}
 if(view==='words'&&sec){wq='';wf=sec==='mine'?'mine':'all'}if(first||view!=='book'||pv!=='book')V[view]();top_();first=false;if(innerWidth<=860){const d=$('side').querySelector('details');if(d)d.open=false}
 if(view==='book'&&sec&&PG[sec])jump('pg'+PG[sec][0]);else if(view==='words'&&sec)jump('s-'+sec);else toTop()};
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.say)say(d.say,d.slow);else if(d.step){step=+d.step;sheet();toTop()}
 else if(d.op){if(Q.did)return;const q=Q.qs[Q.i],g=q.o[d.op]===q.x;[...b.parentNode.children].forEach((c,i)=>{if(q.o[i]===q.x)c.classList.add('ok')});if(!g)b.classList.add('no');judge(g)}
 else if(d.tb){Q.got.push(+d.tb);const x=Q.qs[Q.i].x,full=Q.got.length===x.t.length,g=full&&Q.got.map(i=>x.t[i]).join('')===x.t.join('');if(full)Q.did=true;tiles();if(full)judge(g)}
 else if(d.ta){Q.got=Q.got.filter(i=>i!==+d.ta);tiles()}
 else if(d.hint)$('hint').innerHTML=`<span class="z" style="font-size:32px" lang="zh-CN">${Q.qs[Q.i].x.z}</span><br><span class="p">${Q.qs[Q.i].x.p}</span>`;
 else if(d.next){Q.i++;ask()}else if(d.again)Q.key==='review'?review():sheet();
 else if(d.open){T.open[d.open]=1;say(T.l.d[d.open].z);dt()}else if(d.turn){const x=T.l.d[T.i++];if(x.a!=='나')say(x.z);dt()}else if(d.talk)talk(T.l);
 else if(d.dr){const [w,i,k]=d.dr.split(',').map(Number);dd(w,i,k);say(DR[w][i][k].z)}
 else if(d.rv)quiz(shuf(Object.keys(S.weak).filter(z=>byZ[z])).slice(0,10).map((z,i)=>q1(byZ[z],['order','say','listen'][i%3])),'review');
 else if(d.go){if(location.hash.slice(1)===d.go)route();else location.hash=d.go}else if(d.go2){words();toTop()}
 else if(d.hd){hd=hd===d.hd?'':d.hd;document.querySelectorAll('[data-hd]').forEach(x=>x.setAttribute('aria-pressed',x.dataset.hd===hd));wl()}
 else if(d.kn){if(S.known[d.kn])delete S.known[d.kn];else S.known[d.kn]=1;b.setAttribute('aria-pressed',!!S.known[d.kn]);b.textContent=S.known[d.kn]?'외웠어요':'외우기';$('kc').textContent=WL.filter(x=>S.known[x.z]).length;save()}
 else if(d.rm){S.mine.splice(+d.rm,1);save();wl()}
 else if(d.fc){const a=wsel();if(a.length){fc={a:shuf(a),i:0,o:false};card_();toTop()}}else if(d.flip){fc.o=!fc.o;if(fc.o)say(fc.a[fc.i].z);card_()}
 else if(d.fn){const z=fc.a[fc.i].z;if(d.fn==='1')S.known[z]=1;else delete S.known[z];save();fc.i++;fc.o=false;card_()}else if(d.show)show(CS[d.show]);else if(d.close)$('dlg').close()});
app.addEventListener('click',e=>{const w=e.target.closest('[data-row]');if(w&&hd&&!e.target.closest('button'))w.classList.toggle('open')});
app.addEventListener('submit',e=>{e.preventDefault();if(e.target.id==='mk')make_();else if(e.target.id==='add'){const z=$('az').value.trim(),k=$('ak').value.trim();if(!z||!k)return;S.mine.push({z,p:$('ap').value.trim(),k});save();e.target.reset();wf='mine';$('wf').value='mine';wq='';$('wq').value='';wl();$('az').focus()}});
app.addEventListener('change',e=>{if(e.target.id==='wf'){wf=e.target.value;wl()}if(e.target.id==='hg'){S.hg=e.target.checked;save()}});
app.addEventListener('input',e=>{if(e.target.id==='wq'){wq=e.target.value;wl()}if(e.target.id==='sr'){term=e.target.value;cl()}});
addEventListener('hashchange',route);
route();
}
