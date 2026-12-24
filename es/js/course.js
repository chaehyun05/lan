// js/course/p1~p5.js 의 글을 읽어 COURSE 로 만듭니다.
// @ 부|수준   # 장   ## 과   > 설명   T 표   R 종류|제목 + | 글   - 문장 [빈칸]|뜻   ? 문제|답   ! 쓰기   W 단어=뜻; …
const COURSE=(()=>{
const esc=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\*\*(.+?)\*\*/g,'<b>$1</b>');
const parts=[],chaps=[],secs=[];let P,C,S,cno=0;
for(const line of COURSE_SRC.join('\n').split('\n')){
 if(!line.trim())continue;const k=line.split(' ',1)[0],v=line.slice(k.length+1).trim();
 if(k==='@'){const[t,l]=v.split('|');P={no:parts.length+1,t:esc(t),l,ch:[]};parts.push(P)}
 else if(k==='#'){C={no:++cno,t:esc(v),p:P,s:[]};P.ch.push(C);chaps.push(C)}
 else if(k==='##'){S={id:cno+'-'+(C.s.length+1),t:esc(v),c:C,i:secs.length,p:'',T:[],R:[],e:[],q:[],m:[],w:[]};C.s.push(S);secs.push(S)}
 else if(k==='>')S.p+=(S.p?'<br>':'')+esc(v);
 else if(k==='T')S.T.push(line.slice(2).split('|').map(x=>esc(x.trim())));
 else if(k==='R'){const[n,t]=v.split('|');S.R.push({k:n,t:esc(t),x:[]})}
 else if(k==='|')S.R[S.R.length-1].x.push(esc(v));
 else if(k==='-'){const i=v.lastIndexOf('|'),f=esc(v.slice(0,i));S.e.push({f,es:f.replace(/[\[\]]/g,''),a:(f.match(/\[(.+?)\]/)||[])[1]||'',ko:esc(v.slice(i+1))})}
 else if(k==='?'){const i=v.lastIndexOf('|');S.q.push([esc(v.slice(0,i)),esc(v.slice(i+1))])}
 else if(k==='!')S.m.push(esc(v));
 else if(k==='W')S.w=v.split(';').map(x=>{const i=x.indexOf('=');return[esc(x.slice(0,i).trim()),esc(x.slice(i+1).trim())]});
 else throw Error('알 수 없는 줄: '+line)}
const seen=new Set();for(const s of secs)s.w.forEach(w=>{w[2]=!seen.has(w[0].toLowerCase());seen.add(w[0].toLowerCase())});
const get=id=>secs.find(s=>s.id===id);
// 복습: 1과, 3과, 7과 앞의 문장
const back=s=>[1,3,7].filter(k=>s.i>=k).map((k,n)=>{const e=secs[s.i-k].e;return e[(s.i+n)%e.length]});
// 추천 순서: 시험에 필요한 부를 먼저, 의전은 뒤에
const PATH={rec:[1,2,3,4,8,7,5,6],toc:[1,2,3,4,5,6,7,8]};
const path=m=>PATH[m].flatMap(n=>parts[n-1].ch.flatMap(c=>c.s));
return{parts,chaps,secs,get,back,path,PATH}})();

// 스페인어 → 한글 발음 (중남미식 s, 점과 문장 부호는 무시)
const HAN=(()=>{
const FIX={'méxico':'메히코','mexicano':'메히카노','mexicana':'메히카나','kim':'김','park':'박','minho':'민호','minsu':'민수','sora':'소라','jiwon':'지원','lee':'이','busan':'부산','seúl':'세울','daegu':'대구','jeju':'제주','dele':'델레','pin':'핀'};
const ON='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ',VO='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ',CO=['','ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ'];
const V={a:'ㅏ',e:'ㅔ',i:'ㅣ',o:'ㅗ',u:'ㅜ'},Y={a:'ㅑ',e:'ㅖ',i:'ㅣ',o:'ㅛ',u:'ㅠ'},W={a:'ㅘ',e:'ㅞ',i:'ㅟ',o:'ㅝ',u:'ㅜ'};
const C={p:'ㅍ',b:'ㅂ',t:'ㅌ',d:'ㄷ',k:'ㅋ',g:'ㄱ',s:'ㅅ',J:'ㅎ',f:'ㅍ',m:'ㅁ',n:'ㄴ',r:'ㄹ',l:'ㄹ',C:'ㅊ',N:'ㄴ'};
const word=w0=>{const lo=w0.toLowerCase();if(FIX[lo])return FIX[lo];
 let w=lo.replace(/ñ/g,'N').replace(/ü/g,'U').normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC');
 w=w.replace(/ch/g,'C').replace(/ll/g,'Y').replace(/rr/g,'r').replace(/qu(?=[ei])/g,'k').replace(/gu(?=[ei])/g,'g~').replace(/g(?=[ei])/g,'J').replace(/g~/g,'g').replace(/U/g,'u').replace(/c(?=[ei])/g,'s').replace(/[cq]/g,'k').replace(/z/g,'s').replace(/j/g,'J').replace(/^x/,'s').replace(/x/g,'ks').replace(/v/g,'b').replace(/h/g,'').replace(/y$/,'i').replace(/y(?=[^aeiou])/g,'i').replace(/y/g,'Y');
 const out=[];const push=(o,v)=>out.push([o,v,'']);
 for(let i=0;i<w.length;i++){const c=w[i],n=w[i+1]||'',L=out[out.length-1];
  if(V[c]){push('ㅇ',V[c]);continue}
  if('YNw'.includes(c)){if(V[n]){push(c==='N'?'ㄴ':'ㅇ',(c==='w'?W:Y)[n]);i++}else push(c==='N'?'ㄴ':'ㅇ',c==='N'?'ㅡ':'ㅣ');continue}
  if(!C[c])return w0;
  if(V[n]){if(c==='l'&&L&&!L[2])L[2]='ㄹ';push(C[c],V[n]);i++;continue}
  if(L&&!L[2]&&L[1]!=='ㅡ'){
   if(c==='n'){L[2]=/[kg]/.test(n)?'ㅇ':'ㄴ';continue}
   if(c==='m'&&n!=='n'){L[2]='ㅁ';continue}
   if(c==='l'){L[2]='ㄹ';continue}
   if(c==='k'&&/[tsk]/.test(n)){L[2]='ㄱ';continue}
   if(c==='p'&&/[tsk]/.test(n)){L[2]='ㅂ';continue}}
  push(C[c],'ㅡ')}
 return out.map(([o,v,c])=>String.fromCharCode(0xAC00+(ON.indexOf(o)*21+VO.indexOf(v))*28+CO.indexOf(c))).join('')};
return t=>t.replace(/\(.*?\)/g,'').replace(/[«»¿¡]/g,'').replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]+/g,word).trim()})();
if(typeof module!=='undefined')module.exports={COURSE,HAN};
