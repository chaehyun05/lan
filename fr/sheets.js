// 학습지 쪽 모양. 사이트의 문제집 화면과 PDF가 함께 씁니다. 내용은 data.js에 있습니다.
const COVER=`<div style="width: 794px; height: 1123px; box-sizing: border-box; background: #ffffff; color: #14243a; font-family: 'Gothic A1', 'Noto Sans KR', sans-serif; display: flex; flex-direction: column">
<div style="background: #0b62b8; color: #ffffff; padding: 60px 60px 0; height: 790px; box-sizing: border-box; display: flex; flex-direction: column">
<div style="font-size: 20px; font-weight: 700">왕초보 · 하루 3쪽 · 20일</div>
<h1 style="margin: 18px 0 0; font-family: 'Jua', 'Gothic A1', sans-serif; font-weight: 400; font-size: 84px; line-height: 1.08">프랑스어<br>여행회화 학습지</h1>
<p style="margin: 20px 0 0; font-size: 20px; line-height: 1.6">따라 쓰고, 채우고, 말하다 보면<br>표현 96개와 단어 160개가 남아요.</p>
<svg aria-hidden="true" viewBox="0 0 674 318" style="width: 794px; height: 375px; margin: auto -60px 0; display: block">
<g transform="translate(0 68)"><circle cx="560" cy="70" r="44" fill="#ffd23f"></circle>
<path d="M0 250V196h70v-34h84v34h60v-50h96v104z" fill="#3f8bd6"></path>
<path d="M420 250v-70h80v-26h74v26h100v70z" fill="#3f8bd6"></path>
<path d="M352 0h8l5 60 8 62 16 62 34 66h-42c-3-18-12-28-25-28s-22 10-25 28h-42l34-66 16-62 8-62z" fill="#ffffff"></path>
<path d="M326 122h60v9h-60zM312 180h88v10h-88z" fill="#d6293e"></path>
</g>
</svg>
</div>
<div style="flex: 1; padding: 30px 60px 44px; display: flex; flex-direction: column; justify-content: space-between">
<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 18px">
<div style="display: flex; flex-direction: column; gap: 8px"><div style="background: #0b62b8; height: 12px"></div><div style="font-family: 'Jua', sans-serif; font-size: 40px; line-height: 1; color: #0b62b8">A</div><div style="font-size: 18px; font-weight: 700">인사와 소리</div><div style="font-size: 16px">1~5일</div></div>
<div style="display: flex; flex-direction: column; gap: 8px"><div style="background: #d6293e; height: 12px"></div><div style="font-family: 'Jua', sans-serif; font-size: 40px; line-height: 1; color: #d6293e">B</div><div style="font-size: 18px; font-weight: 700">카페와 식당</div><div style="font-size: 16px">6~10일</div></div>
<div style="display: flex; flex-direction: column; gap: 8px"><div style="background: #0f7f6c; height: 12px"></div><div style="font-family: 'Jua', sans-serif; font-size: 40px; line-height: 1; color: #0f7f6c">C</div><div style="font-size: 18px; font-weight: 700">이동·숙소·쇼핑</div><div style="font-size: 16px">11~15일</div></div>
<div style="display: flex; flex-direction: column; gap: 8px"><div style="background: #8a4a9e; height: 12px"></div><div style="font-family: 'Jua', sans-serif; font-size: 40px; line-height: 1; color: #8a4a9e">D</div><div style="font-size: 18px; font-weight: 700">대화 이어가기</div><div style="font-size: 16px">16~20일</div></div>
</div>
<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 24px; font-size: 18px">
<div style="border: 2px solid #14243a; border-radius: 10px; padding: 18px 20px; display: flex; align-items: center; height: 34px">이름</div>
<div style="border: 2px solid #14243a; border-radius: 10px; padding: 18px 20px; display: flex; align-items: center; height: 34px">시작한 날</div>
</div>
</div>
</div>`;
function buildSheets(){
const ko=s=>s.replace(/ \([^)]*=[^)]*\)/,'');
const esc=s=>String(s).replace(/’/g,"'").replace(/&/g,'&amp;').replace(/</g,'&lt;');
const plain=s=>s.replace(/[\[\]]/g,'');
const F="font-family: 'Andika', 'Gothic A1', sans-serif";
const J="font-family: 'Jua', 'Gothic A1', sans-serif; font-weight: 400";
const KA=['ㄱ','ㄴ','ㄷ','ㄹ','ㅁ','ㅂ'];
const PERM=[[2,0,4,1,5,3],[3,5,0,4,2,1],[1,4,3,5,0,2],[4,2,5,0,1,3]];
const blank=(w,hint)=>{const n=[...w].length;return `<span style="display: inline-block; min-width: ${Math.max(64,n*15)}px; border-bottom: 2px solid #14243a; color: #5b6a7e; line-height: 1.15">${hint?esc([...w][0]):'&nbsp;'}</span>`};
const gap=(s,hint=true)=>esc(s).replace(/\[(.+?)\]/g,(_,w)=>blank(w,hint));
const doc=(title,body)=>`<div style="position: relative; width: 794px; height: 1123px; box-sizing: border-box; background: #ffffff; color: #14243a; font-family: 'Gothic A1', 'Noto Sans KR', sans-serif; word-break: keep-all; font-size: 16px; line-height: 1.4; padding: 0 48px 40px; display: flex; flex-direction: column; justify-content: space-between">
${body}
</div>`;
const field=(l,w)=>`<div style="border-bottom: 2px solid #ffffff; width: ${w}px; font-size: 14px; padding-bottom: 3px">${l}</div>`;
const headA=(D,S)=>`<div style="margin: 0 -48px; background: ${S.color}; color: #ffffff; padding: 24px 48px 16px; display: flex; justify-content: space-between; align-items: flex-end; gap: 20px">
<div style="display: flex; align-items: center; gap: 18px"><div style="${J}; font-size: 60px; line-height: 1">${S.k}${D.d}</div><div><h1 style="margin: 0; ${J}; font-size: 30px; line-height: 1.15">${D.t}</h1><div style="font-size: 15px; margin-top: 3px">${D.goal}</div></div></div>
<div style="display: flex; gap: 12px; flex: none">${field('날짜',62)}${field('걸린 시간',84)}</div>
</div>`;
const headB=(D,S,n)=>`<div style="margin: 0 -48px; background: ${S.color}; color: #ffffff; padding: 18px 48px 12px; display: flex; justify-content: space-between; align-items: center">
<h1 style="margin: 0; ${J}; font-size: 26px; line-height: 1.15">${S.k}${D.d} ${D.t} · 뒷면</h1>
<div style="font-size: 17px; font-weight: 700; background: #ffffff; color: #14243a; border-radius: 8px; padding: 7px 14px">맞힌 개수 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;/ ${n}</div>
</div>`;
const q=(n,t,S,sub='')=>`<h2 style="margin: 0 0 6px; font-size: 18px; line-height: 1.3; font-weight: 700; display: flex; align-items: center; gap: 9px"><span style="background: ${S.color}; color: #ffffff; width: 26px; height: 26px; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; font-size: 15px; flex: none">${n}</span>${t}${sub?`<span style="font-weight: 400; font-size: 14px; color: #4a586b">${sub}</span>`:''}</h2>`;
const guide=(txt,h=40)=>`<div style="height: ${h}px; box-sizing: border-box; border-top: 1px solid #c3ccd8; border-bottom: 2px solid #7d8a9b; position: relative; margin-top: 4px"><div style="position: absolute; left: 0; right: 0; top: ${Math.round(h*.42)}px; border-top: 1px dashed #c3ccd8"></div><div style="position: relative; ${F}; font-size: 25px; line-height: ${h-1}px; color: #a3aebc; white-space: nowrap; padding-left: 4px">${txt}</div></div>`;
const talk=(D)=>D.talk.map(([w,f,k])=>`<div style="display: flex; gap: 10px; align-items: baseline; padding: 4px 0; border-bottom: 1px solid #dde3ea"><span style="flex: none; width: 38px; font-size: 14px; font-weight: 700; color: ${w=='B'?'#14243a':'#5b6a7e'}">${w=='B'?'나':'상대'}</span><span style="flex: 1; ${F}; font-size: 17px; line-height: 1.35">${gap(f)}</span><span style="flex: none; width: 246px; font-size: 14px; color: #4a586b">${esc(k)}</span></div>`).join('\n');
const sitRows=a=>a.map(([k],i)=>`<div style="display: flex; flex-direction: column"><div style="font-size: 16px">(${i+1}) ${esc(k)}</div><div style="height: 32px; border-bottom: 2px solid #7d8a9b"></div></div>`).join('\n');
const pages=[],ans=[],wans={};
const headW=(D,S,t,r)=>`<div style="margin: 0 -48px; background: ${S.color}; color: #ffffff; padding: 18px 48px 12px; display: flex; justify-content: space-between; align-items: center"><h1 style="margin: 0; ${J}; font-size: 26px; line-height: 1.15">${S.k}${D.d} ${t}</h1><div style="font-size: 15px">${r}</div></div>`;
function wordPage(D,S){
  if(!D.test){
    const rows=WORDS[D.d].map(([f,p,k])=>{const n=[...f].length*13+30,rep=Math.max(1,Math.min(2,Math.floor(330/n)));return `<div style="display: flex; gap: 16px; align-items: center; border-bottom: 1px solid #c3ccd8; padding-bottom: 8px"><span style="flex: none; width: 18px; height: 18px; border: 2px solid #14243a; border-radius: 4px"></span><div style="flex: none; width: 206px"><div style="${F}; font-size: 21px; font-weight: 700; line-height: 1.2">${esc(f)}</div><div style="font-size: 15px; color: ${S.color}; font-weight: 700">${esc(p)}</div><div style="font-size: 15px">${esc(k)}</div></div><div style="flex: 1">${guide(Array(rep).fill(`<span style="margin-right: 30px">${esc(f)}</span>`).join(''),36)}${guide('&nbsp;',36)}</div></div>`}).join('\n');
    pages.push([`d${D.d}-w`,`${D.d}일차 단어`,doc('',headW(D,S,'오늘의 단어 10개','외우면 네모에 표시하세요')+rows)]);
  }else{
    const pool=learn.filter(x=>D.d==20||x.s==D.s).flatMap(x=>WORDS[x.d]),m=D.d==20?37:7,pick=Array.from({length:20},(_,i)=>pool[(i*m+3)%pool.length]);
    wans[D.d]=pick;
    const cell=(w,i)=>`<div style="display: flex; align-items: flex-end; gap: 10px; height: 44px"><span style="flex: none; font-size: 16px; line-height: 1.2">(${i+1}) ${i<10?esc(w[2]):`<span style="${F}; font-size: 18px">${esc(w[0])}</span>`}</span><span style="flex: 1; border-bottom: 2px solid #7d8a9b"></span></div>`;
    pages.push([`d${D.d}-w`,`${D.d}일차 단어 시험`,doc('',[headW(D,S,'단어 시험','맞힌 개수 &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; / 20'),`<div>${q(1,'프랑스어로 쓰세요. le, la도 함께 쓰세요.',S)}${pick.slice(0,10).map(cell).join('')}</div>`,`<div>${q(2,'우리말 뜻을 쓰세요.',S)}${pick.slice(10).map((w,i)=>cell(w,i+10)).join('')}</div>`].join('\n'))]);
  }
}
const learn=DAYS.filter(d=>!d.test);
const blanks=D=>D.talk.flatMap(t=>[...t[1].matchAll(/\[(.+?)\]/g)].map(m=>m[1]));
const pickCloze=D=>{const sit=new Set(D.sit.map(s=>s[1]));const o=D.items.map((_,i)=>i).sort((a,b)=>(sit.has(plain(D.items[a][0]))-sit.has(plain(D.items[b][0])))||a-b);return o.slice(0,4).sort((a,b)=>a-b)};
for(const D of DAYS){
  const S=STAGES[D.s];
  if(!D.test){
    const prev=learn[learn.indexOf(D)-1];
    const rec=prev?[prev.items[(D.d)%6],prev.items[(D.d+3)%6]]:null;
    const recall=rec?`<div style="display: flex; gap: 18px; align-items: flex-end; font-size: 15px"><div style="flex: none; font-weight: 700; color: ${S.color}">지난 복습<br>프랑스어로</div>${rec.map(r=>`<div style="flex: 1"><div>${esc(ko(r[2]))}</div><div style="border-bottom: 2px solid #7d8a9b; height: 24px"></div></div>`).join('')}</div>`
      :`<div style="font-size: 15px"><b style="color: ${S.color}">이렇게 해요</b> 소리 내어 읽고, 회색 글자를 따라 쓴 다음, 빈 줄에 안 보고 한 번 더 쓰세요. <b>쓰면서 꼭 입으로 말해요.</b></div>`;
    const rows=D.items.map((it,i)=>{const f=plain(it[0]);const w=[...f].length*14.5+34;const rep=Math.max(1,Math.min(3,Math.floor(690/w)));
      const t=Array(rep).fill(`<span style="margin-right: 34px">${esc(f)}</span>`).join('');
      return `<div><div style="display: flex; align-items: baseline; gap: 12px"><span style="${F}; font-size: 21px; font-weight: 700; line-height: 1.25">${esc(f)}</span><span style="font-size: 15px; color: ${S.color}; font-weight: 700">${esc(it[1])}</span></div><div style="font-size: 15px; line-height: 1.25">${esc(it[2])}</div>${guide(t,38)}${guide('&nbsp;',38)}</div>`}).join('\n');
    pages.push([`d${D.d}-a`,`${D.d}일차 앞면`,doc(`${D.d}일차 앞면 ${D.t}`,[headA(D,S),recall,rows,`<div style="background: #fff3c9; border-radius: 10px; padding: 12px 16px; font-size: 15px; line-height: 1.5"><b>알아 두기</b> ${D.tip}</div>`].join('\n'))]);
    const pm=PERM[D.d%4],cz=pickCloze(D),n=6+4+blanks(D).length+3;
    const match=`<div>${q(1,'알맞은 뜻끼리 줄로 이으세요.',S)}${D.items.map((it,i)=>`<div style="display: flex; align-items: center; height: 32px; font-size: 16px"><span style="width: 330px; ${F}; font-size: 17px; white-space: nowrap">${i+1}. ${esc(plain(it[0]))}</span><span style="width: 9px; height: 9px; border-radius: 50%; background: #14243a; margin-left: 10px"></span><span style="flex: 1"></span><span style="width: 9px; height: 9px; border-radius: 50%; background: #14243a; margin-right: 12px"></span><span style="width: 232px; font-size: 15px; white-space: nowrap">${KA[i]}. ${esc(ko(D.items[pm[i]][2]))}</span></div>`).join('\n')}</div>`;
    const cloze=`<div>${q(2,'빈칸을 채우세요.',S,'첫 글자는 힌트예요')}${cz.map((c,i)=>`<div style="display: flex; justify-content: space-between; align-items: baseline; gap: 12px; padding: 5px 0"><span style="${F}; font-size: 18px; line-height: 1.35">(${i+1}) ${gap(D.items[c][0])}</span><span style="font-size: 14px; color: #4a586b; flex: none">${esc(ko(D.items[c][2]))}</span></div>`).join('\n')}</div>`;
    pages.push([`d${D.d}-b`,`${D.d}일차 뒷면`,doc(`${D.d}일차 뒷면 ${D.t}`,[headB(D,S,n),match,cloze,`<div>${q(3,'대화를 완성하고 소리 내어 읽으세요.',S)}${talk(D)}</div>`,`<div>${q(4,'이럴 때 뭐라고 할까요? 프랑스어로 쓰세요.',S)}<div style="display: flex; flex-direction: column; gap: 6px">${sitRows(D.sit)}</div></div>`].join('\n'))]);
    ans.push([D,[`1. ${D.items.map((_,i)=>`${i+1}-${KA[pm.indexOf(i)]}`).join(' ')}`,`2. ${cz.map(c=>D.items[c][0].match(/\[(.+?)\]/)[1]).join(' / ')}`,`3. ${blanks(D).join(' / ')}`,`4. ${D.sit.map(s=>s[1]).join(' / ')}`,...(rec?[`지난 복습: ${rec.map(r=>plain(r[0])).join(' / ')}`]:[])]]);
  }else{
    const pool=(D.d==20?learn:learn.filter(x=>x.s==D.s)).flatMap(x=>x.items);
    const st=D.d==20?5:1, a=[],b=[],c=[];
    const order=pool.map((_,i)=>(i*(D.d==20?11:7)+3)%pool.length);
    order.forEach(i=>{if(a.length<9)a.push(pool[i]);else if(b.length<8)b.push(pool[i]);else if(c.length<4)c.push(pool[i])});
    const n=9+8+blanks(D).length+4;
    D.dict=c.map(x=>plain(x[0]));
    const l1=a.map((it,i)=>`<div style="display: flex; align-items: flex-end; gap: 14px; height: 37px"><span style="${F}; font-size: 17px; white-space: nowrap; line-height: 1.2">(${i+1}) ${esc(plain(it[0]))}</span><span style="flex: 1; border-bottom: 2px solid #7d8a9b"></span></div>`).join('\n');
    const l2=b.map((it,i)=>`<div><div style="font-size: 16px; line-height: 1.3">(${i+1}) ${esc(ko(it[2]))}</div><div style="height: 32px; border-bottom: 2px solid #7d8a9b"></div></div>`).join('\n');
    pages.push([`d${D.d}-a`,`${D.d}일차 앞면`,doc(`${D.d}일차 앞면 ${D.t}`,[headA(D,S),`<div>${q(1,'우리말 뜻을 쓰세요.',S)}${l1}</div>`,`<div>${q(2,'프랑스어로 쓰세요.',S)}<div style="display: flex; flex-direction: column; gap: 7px">${l2}</div></div>`].join('\n'))]);
    pages.push([`d${D.d}-b`,`${D.d}일차 뒷면`,doc(`${D.d}일차 뒷면 ${D.t}`,[headB(D,S,n),
      `<div>${q(3,'대화를 완성하세요.',S,'첫 글자는 힌트예요')}${talk(D)}</div>`,
      `<div>${q(4,'듣고 받아쓰세요.',S,`사이트 ${D.d}일차의 “받아쓰기”를 누르세요`)}${[1,2,3,4].map(i=>`<div style="display: flex; gap: 10px; align-items: flex-end"><span style="width: 26px">(${i})</span><div style="flex: 1">${guide('&nbsp;',42)}</div></div>`).join('\n')}</div>`,
      `<div>${q(5,'역할극: 소리 내어 말해 보세요.',S)}<div style="background: #fff3c9; border-radius: 10px; padding: 14px 16px; line-height: 1.55">${D.role}</div><div style="display: flex; gap: 26px; margin-top: 12px">${['안 보고 말했어요','조금 보고 말했어요','다시 연습할래요'].map(x=>`<span style="display: flex; align-items: center; gap: 8px"><span style="width: 18px; height: 18px; border: 2px solid #14243a; border-radius: 4px"></span>${x}</span>`).join('')}</div></div>`,
      `<div style="border: 2px solid ${S.color}; border-radius: 10px; padding: 12px 16px; font-size: 15px">${Math.ceil(n*.8)}개 이상 맞히면 ${D.d==20?'졸업이에요. 자신 없는 단계만 한 번 더 풀고 떠나세요.':'다음 단계로 가요. 그보다 적으면 틀린 날의 앞면을 한 번 더 쓰고 오세요.'}</div>`].join('\n'))]);
    ans.push([D,[`1. ${a.map(x=>ko(x[2])).join(' / ')}`,`2. ${b.map(x=>plain(x[0])).join(' / ')}`,`3. ${blanks(D).join(' / ')}`,`4. ${c.map(x=>plain(x[0])).join(' / ')}`]]);
  }
  wordPage(D,S);
}
const bar=(t,c='#0b62b8')=>`<div style="margin: 0 -48px; background: ${c}; color: #ffffff; padding: 26px 48px 18px"><h1 style="margin: 0; ${J}; font-size: 34px; line-height: 1.15">${t}</h1></div>`;
const S0=STAGES[0];
const guideP=doc('공부 방법과 소리표',[bar('시작하기 전에'),
`<div>${q(1,'하루 25분쯤, 이 순서로 하세요.',S0)}<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 14px">${[['듣기','사이트에서 그날 표현과 단어를 두 번 들어요.'],['따라 쓰기','앞면을 소리 내며 써요.'],['풀기','앞면을 덮고 뒷면을 푼 뒤, 단어 10개를 써요.'],['채점','정답지로 채점하고 틀린 것만 다시 말해요.']].map(([a,b])=>`<div style="border-top: 6px solid #0b62b8; padding-top: 8px"><div style="${J}; font-size: 21px">${a}</div><div style="font-size: 15px; line-height: 1.5">${b}</div></div>`).join('')}</div></div>`,
`<div>${q(2,'글자를 보면 이렇게 소리 내요.',S0)}<div style="display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); column-gap: 28px">${SOUNDS.map(([a,b,c])=>`<div style="border-bottom: 1px solid #c3ccd8; padding: 8px 0; min-height: 50px; display: flex; gap: 10px; align-items: center"><span style="width: 92px; flex: none; ${F}; font-weight: 700; font-size: ${a.length>9?15:19}px; color: #0b62b8">${a}</span><span style="line-height: 1.35"><b>${b}</b><br><span style="font-size: 14px">${c}</span></span></div>`).join('')}</div></div>`,
`<div style="background: #fff3c9; border-radius: 10px; padding: 14px 18px; font-size: 16px; line-height: 1.6"><b>한글 발음은 발판이에요.</b> 프랑스어의 r, u, 콧소리는 한글로 정확히 적을 수 없어요. 이 책은 r을 “ㅎ”으로 적었지만 실제로는 목 안쪽을 살짝 긁는 소리예요. 꼭 소리를 듣고 따라 하세요.</div>`,
`<div>${q(3,'20일을 마치면',S0)}<div style="line-height: 1.6">주문, 길 묻기, 표 사기, 체크인, 쇼핑, 도움 청하기와 짧은 자기소개를 할 수 있어요. 못 알아들었을 때 되묻는 말(16일차)까지 익히면 대화가 끊기지 않아요. 더 자유로운 대화를 하고 싶다면 두 바퀴째에는 단어를 바꿔 가며 말해 보세요.</div></div>`].join('\n'));
const ansBlock=([D,L],big)=>`<div style="display: flex; gap: 14px; border-top: 1px solid #7d8a9b; padding-top: 7px"><div style="width: 58px; flex: none; ${J}; font-size: 24px; line-height: 1.1; color: ${STAGES[D.s].color}">${STAGES[D.s].k}${D.d}</div><div style="font-size: ${big?17:14}px; line-height: ${big?1.7:1.45}; ${F}">${L.map(x=>`<div>${esc(x)}</div>`).join('')}${wans[D.d]?`<div>단어 시험: ${wans[D.d].map((w,i)=>`(${i+1}) ${esc(i<10?w[0]:w[2])}`).join('&nbsp; ')}</div>`:''}</div></div>`;
const ansPages=[[0,6],[6,11],[11,16],[16,20]].map(([a,b],i)=>doc(`정답 ${i+1}`,[bar(`정답 ${i+1}`,'#d6293e'),`<div style="flex: 1; display: flex; flex-direction: column; justify-content: space-between; padding-top: 14px">${ans.slice(a,b).map(x=>ansBlock(x)).join('\n')}</div>`].join('\n')));
const dayAns=d=>{const x=ans.find(a=>a[0].d==d),S=STAGES[x[0].s];return doc('',[bar(`${d}일차 정답`,'#d6293e'),ansBlock(x,1),`<div>${q('✓','틀린 말을 한 번 더 쓰세요.',S)}${Array(x[0].test?5:8).fill(guide('&nbsp;',44)).join('')}</div>`].join('\n'))};
const find=f=>learn.flatMap(d=>d.items).find(i=>plain(i[0])===f)||(()=>{throw f})();
const cheat=[['말 걸기·되묻기',3,['Excusez-moi.','Vous parlez anglais ?','Vous pouvez répéter ?',"Plus lentement, s'il vous plaît.","Vous pouvez l'écrire ?",'Je ne comprends pas.']],['카페·식당',1,['Je voudrais un café.',"Une table pour deux, s'il vous plaît.","La carte, s'il vous plaît.","L'addition, s'il vous plaît.","Par carte, s'il vous plaît.",'Où sont les toilettes ?']],['이동·숙소·쇼핑',2,['Où est la gare ?',"Un billet pour Lyon, s'il vous plaît.","À cette adresse, s'il vous plaît.",'Je peux laisser mes bagages ?',"C'est combien ?",'Je prends ça.']],['위급할 때',0,['Au secours !',"J'ai besoin d'aide.","J'ai mal au ventre.","J'ai perdu mon passeport.",'Appelez la police !']]];
const cheatP=doc('',[bar('여행 가방에 넣어 갈 한 장','#14243a'),...cheat.map(([t,s,l])=>`<div><h2 style="margin: 0 0 4px; ${J}; font-size: 21px; color: ${STAGES[s].color}">${t}</h2>${l.map(find).map(i=>`<div style="display: flex; gap: 10px; align-items: baseline; border-bottom: 1px solid #c3ccd8; padding: 4px 0"><span style="flex: 1; ${F}; font-size: 17px; font-weight: 700; line-height: 1.3">${esc(plain(i[0]))}</span><span style="width: 214px; font-size: 14px">${i[1]}</span><span style="width: 178px; font-size: 14px">${i[2]}</span></div>`).join('')}</div>`),
`<div style="background: #d6293e; color: #ffffff; border-radius: 10px; padding: 12px 18px; font-size: 18px; font-weight: 700">긴급 전화 112 · 의료 15 · 경찰 17 · 소방 18</div>`].join('\n'));

const alphaRow=([c,n,w,p,k])=>`<div style="display: flex; align-items: center; gap: 14px"><div style="flex: none; width: 92px; ${F}; font-size: 38px; font-weight: 700; line-height: 1; color: #0b62b8">${c}${c.toLowerCase()}</div><div style="flex: none; width: 108px; font-size: 18px; font-weight: 700">${n}</div><div style="flex: none; width: 128px; line-height: 1.25"><span style="${F}; font-size: 17px; font-weight: 700">${esc(w)}</span><br><span style="font-size: 14px">${p} · ${k}</span></div><div style="flex: 1">${guide(Array(3).fill(`<span style="margin-right: 26px">${c} ${c.toLowerCase()}</span>`).join(''),58)}</div></div>`;
const letters=(a,b,t)=>doc('',[bar(t),`<div style="font-size: 15px">글자 이름을 소리 내어 말하면서 따라 쓰고, 남은 자리에 두 번 더 쓰세요.</div>`,...ALPHA.slice(a,b).map(alphaRow)].join('\n'));
const accP=doc('',[bar('글자 위의 기호와 철자 말하기'),
`<div>${q(1,'기호가 붙은 글자를 따라 쓰세요.',S0)}<div style="display: flex; flex-direction: column; gap: 16px">${ACCENTS.map(([c,n,d,w,p,k])=>`<div style="display: flex; gap: 16px; align-items: center"><div style="flex: none; width: 278px; line-height: 1.4"><span style="${F}; font-size: 26px; font-weight: 700; color: #0b62b8">${c}</span> <b>${n}</b><br><span style="font-size: 15px">${d}</span></div><div style="flex: 1">${guide(`${c} &nbsp; ${w}`,52)}<div style="font-size: 14px">${w} ${p} · ${k}</div></div></div>`).join('')}</div></div>`,
`<div>${q(2,'헷갈리기 쉬운 글자예요. 소리 내어 읽으세요.',S0)}<div style="display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 12px">${[['G','제'],['J','지'],['E','으'],['I','이']].map(([a,b])=>`<div style="border: 2px solid #0b62b8; border-radius: 10px; padding: 10px; text-align: center"><span style="${F}; font-size: 34px; font-weight: 700">${a}</span><br>${b}</div>`).join('')}</div></div>`,
`<div>${q(3,'내 이름을 철자로 말해 보세요.',S0,'호텔에서 자주 물어봐요')}<div style="background: #fff3c9; border-radius: 10px; padding: 14px 16px; line-height: 1.6"><span style="${F}; font-weight: 700">Ça s'écrit comment ?</span> 싸 세크히 꼬망 · 철자가 어떻게 돼요?<br><span style="${F}; font-weight: 700">K, I, M.</span> 까, 이, 엠</div><div style="margin-top: 10px">여권에 적힌 이름을 한 칸에 한 글자씩 쓰고, 아래에 읽는 법을 쓰세요.</div><div style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); margin-top: 8px; border-left: 2px solid #7d8a9b; border-top: 2px solid #7d8a9b">${Array(24).fill('<div style="height: 46px; border-right: 2px solid #7d8a9b; border-bottom: 2px solid #7d8a9b"></div>').join('')}</div></div>`].join('\n'));
const all=[['cover','표지',COVER],['guide','시작하기 전에',guideP],['alpha-1','알파벳 A~M',letters(0,13,'알파벳 A부터 M까지')],['alpha-2','알파벳 N~Z',letters(13,26,'알파벳 N부터 Z까지')],['alpha-3','기호와 철자',accP],...pages,...ansPages.map((h,i)=>[`answer-${i+1}`,`정답 ${i+1}`,h]),['pocket','여행 가방용 한 장',cheatP]].map(([id,name,html])=>({id,name,html}));
const ws=learn.flatMap(d=>WORDS[d.d].map(w=>[d,w]));
const wordList=[0,1,2,3].map(s=>({id:'words-'+(s+1),name:'단어장 '+STAGES[s].name,html:doc('',[`<div style="margin: 0 -48px; background: ${STAGES[s].color}; color: #ffffff; padding: 22px 48px 14px"><h1 style="margin: 0; ${J}; font-size: 30px; line-height: 1.15">단어장 ${STAGES[s].k} ${STAGES[s].name}</h1></div>`,`<div style="flex: 1; display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); grid-template-rows: repeat(20, 1fr); grid-auto-flow: column; column-gap: 30px; padding-top: 10px">${ws.filter(x=>x[0].s==s).map(([d,w])=>`<div style="display: flex; align-items: center; gap: 9px; border-bottom: 1px solid #c3ccd8"><span style="flex: none; width: 15px; height: 15px; border: 2px solid #14243a; border-radius: 3px"></span><span style="flex: 1; line-height: 1.2"><span style="${F}; font-size: 17px; font-weight: 700">${esc(w[0])}</span><br><span style="font-size: 13px; color: ${STAGES[s].color}">${esc(w[1])}</span></span><span style="flex: none; width: 118px; font-size: 14px; text-align: right">${esc(w[2])}</span></div>`).join('')}</div>`].join('\n'))}));
const dict=Object.fromEntries(DAYS.filter(d=>d.test).map(d=>[d.d,d.dict]));
return {all,wordList,dayAns,dict};
}
