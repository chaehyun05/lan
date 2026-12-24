// ‘오늘 분량’을 정하고 PDF 하나로 묶는 코드. 첫 화면, 정처기, 투운사, 일본어 머리띠가 함께 씁니다.
// 단원 목록과 쪽 번호는 today-data.js (tools/build_today.py 가 만듦)
const TODAY=(()=>{
const base=new URL('.',document.currentScript.src).href,D=TODAY_DATA;
const get=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},set=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const day0=()=>{const n=new Date;return Math.round(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
// 과목마다 진도를 적는 곳: [저장 이름, 안쪽 이름, ‘끝냄’ 값]
const REC={fr:['fr20','sec',day0],es:['lan-es-v1','cdone',()=>1],zh:['zh-sheet-v1','done',()=>true],ja:['ja-cfin',null,()=>1],info:['exam-info','done',()=>1],fund:['exam-fund','done',()=>1],com:['exam-com','done',()=>1],han:['exam-han','done',()=>1]};
const rec=id=>REC[id]||['lan-basic-'+id,'done',()=>1];
const isDone=(id,k)=>{const[f,p]=rec(id),o=get(f,{}),v=(p?o[p]:o)?.[k];return id==='ja'?!!v||get('ja-cscore',{})[k]>=80:v!=null&&v!==false};
const put=(id,k,on)=>{const[f,p,v]=rec(id),o=get(f,{}),t=p?(o[p]??={}):o;if(on)t[k]=v();else delete t[k];set(f,o)};
const units=id=>{const s=D[id];return id==='es'&&get('lan-es-v1',{}).path==='toc'?s.toc.map(i=>s.u[i]):s.u};
const per=id=>REC[id]&&/^(info|fund|com|han)$/.test(id)?get('exam-'+id,{}).n||D[id].per:D[id].per;
const next=id=>{const U=units(id),r=U.filter(u=>!isDone(id,u[0]));return(r.length?r:U.slice(-per(id))).slice(0,per(id))};
const count=id=>units(id).filter(u=>isDone(id,u[0])).length;
let lib;const load=()=>window.PDFLib?Promise.resolve():lib??=new Promise((y,n)=>{const s=document.createElement('script');s.src=base+'basic/pdf-lib.min.js';s.onload=y;s.onerror=()=>{lib=null;n()};document.head.append(s)});
const down=(b,name)=>{const u=URL.createObjectURL(new Blob([b],{type:'application/pdf'})),a=document.createElement('a');a.href=u;a.download=name.replace(/[\\/:*?"<>|]/g,' ')+'.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),60000)};
const date=()=>{const d=new Date;return`${d.getMonth()+1}월 ${d.getDate()}일`};
// 맨 앞 ‘오늘 할 일’ 표는 그림으로 그려 넣음
async function cover(list){
 try{await Promise.all([document.fonts.load('40px Jua','가'),document.fonts.load('28px "IBM Plex Sans KR"','가')])}catch{}
 const c=document.createElement('canvas');c.width=1240;c.height=1754;const x=c.getContext('2d'),F='Jua,"Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif',G='"IBM Plex Sans KR","Apple SD Gothic Neo","Noto Sans CJK KR",sans-serif';
 const cut=(t,w)=>{while(x.measureText(t).width>w&&t.length>1)t=t.slice(0,-2)+'…';return t};
 x.fillStyle='#fff';x.fillRect(0,0,1240,1754);x.fillStyle='#ffd02e';x.fillRect(0,0,1240,310);x.fillStyle='#1d1a16';x.font='108px '+F;x.fillText('오늘 할 공부',84,172);x.font='42px '+F;x.fillText(date(),88,248);
 const h=Math.min(118,1280/list.length);let y=370;x.lineWidth=4;x.strokeStyle='#1d1a16';
 for(const s of list){const m=y+h/2;x.fillStyle=s.color;x.beginPath();x.roundRect(84,y+8,1072,h-16,24);x.fill();x.stroke();x.fillStyle='#fff';x.beginPath();x.roundRect(110,m-22,44,44,10);x.fill();x.stroke();x.fillStyle='#1d1a16';x.textBaseline='middle';x.font='40px '+F;x.fillText(s.name,182,m+2);x.font='27px '+G;x.fillText(cut(s.t,560),480,m+2);x.textBaseline='alphabetic';y+=h}
 x.fillStyle='#655e4f';x.font='28px '+G;x.fillText('끝낸 과목은 네모 칸에 표시하세요.',88,1690);return new Promise(y=>c.toBlob(b=>b.arrayBuffer().then(y),'image/png'))}
async function build(ids,say,withCover){
 await load();const{PDFDocument,PDFName}=PDFLib,out=await PDFDocument.create(),cache={},A4=[595.28,841.89];
 const open=async f=>cache[f]??=await PDFDocument.load(await fetch(base+f).then(r=>{if(!r.ok)throw Error(f);return r.arrayBuffer()}));
 const add=async(f,ix)=>{const d=await open(f);(await out.copyPages(d,ix||d.getPageIndices())).forEach(p=>{p.node.delete(PDFName.of('Annots'));out.addPage(p)})};
 if(withCover){const p=out.addPage(A4);p.drawImage(await out.embedPng(await cover(ids.map(id=>({name:D[id].name,color:D[id].color,t:next(id).map(u=>u[1]).join(', ')})))),{x:0,y:0,width:A4[0],height:A4[1]})}
 const later=[];let n=0;
 for(const id of ids){say(`${D[id].name} 담는 중 (${++n}/${ids.length})`);for(const u of next(id)){await add(u[2],u[3]);if(u[4])later.push(u)}}
 // 정답은 맨 뒤로. 카드 모양 정답은 두 줄로 모아 넣음
 const seen=new Set;let pg,col=0,y=[0,0];
 for(const u of later){if(u[4]!=='card'){const ix=u[4].filter(i=>!seen.has(u[2]+i)&&seen.add(u[2]+i));if(ix.length)await add(u[2],ix);continue}
  const e=await out.embedPage((await open(u[2])).getPage(1)),h=e.height,room=()=>y[col]-h>=30;
  if(!pg||!room()){if(pg&&!col){col=1}else{pg=out.addPage(A4);col=0;y=[812,812]}if(!room()){pg=out.addPage(A4);col=0;y=[812,812]}}
  pg.drawPage(e,{x:30+col*274,y:y[col]-h});y[col]-=h+4}
 return out}
async function save(ids,{btn,msg,cover=false,split=false}={}){
 const say=t=>{if(msg)msg.textContent=t};if(btn)btn.disabled=true;
 try{const G=split?ids.map(i=>[i]):[ids];
  for(const g of G){const o=await build(g,say,cover&&!split),t=g.length===1?`${D[g[0]].name} 오늘 분량 ${date()}`:`오늘의 학습지 ${date()}`;o.setTitle(t);down(await o.save(),t);if(split)await new Promise(r=>setTimeout(r,700))}
  say(G.length>1?`파일 ${G.length}개로 저장했어요.`:'저장했어요. 정답은 맨 뒤에 있어요.');return true}
 catch(e){console.error(e);say('PDF를 만들지 못했어요. 인터넷 연결을 확인하고 다시 눌러 주세요.');return false}
 finally{if(btn)btn.disabled=false}}
return{D,get,set,next,count,units,put,isDone,save,date}})();
