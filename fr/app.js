{
const $ = i => document.getElementById(i), view = $('view');
const esc = s => String(s).replace(/’/g, "'").replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pl = s => s.replace(/[\[\]]/g, '').replace(/’/g, "'"), voice = s => pl(s).replace(/\(\w+\)/g, '');
const mean = s => s.replace(/ \([^)]*=[^)]*\)/, '');
const pad = n => String(n).padStart(2, '0');
const SHEET = buildSheets(), DICT = SHEET.dict;
const PH = DAYS.filter(d => !d.test).flatMap(D => D.items.map((x, i) => ({ id: D.d + '-' + i, d: D.d, s: D.s, fr: pl(x[0]), pr: x[1], ko: x[2], q: mean(x[2]) })));
const WD = Object.entries(WORDS).flatMap(([d, a]) => a.map((x, i) => ({ id: 'w' + d + '-' + i, d: +d, s: DAYS[d - 1].s, fr: x[0], pr: x[1], ko: x[2], q: x[2], w: 1 })));
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const day0 = () => { const n = new Date; return Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5) };

/* 기록 */
const KEY = 'fr20';
let S = { done: {}, cards: {}, star: {}, mine: [] };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
const mine = () => S.mine.map(m => ({ ...m, d: 0, s: -1, q: m.ko, w: 1 }));
const all = () => [...PH, ...WD, ...mine()], by = id => all().find(x => x.id == id);

/* 소리: 기기의 프랑스어 음성 */
const syn = window.speechSynthesis; syn?.getVoices(); let playId = 0, noteT;
const note = t => { $('say').textContent = t; $('say').hidden = !t; clearTimeout(noteT); if (t) noteT = setTimeout(() => $('say').hidden = true, 7000) };
const speak = (t, slow) => new Promise(ok => {
  const bad = () => { note('이 기기에서 프랑스어 소리를 낼 수 없어요. 기기 설정에서 프랑스어 음성을 추가하거나 크롬으로 열어 보세요.'); ok() };
  if (!syn) return bad();
  const vs = syn.getVoices(), f = vs.filter(v => /^fr/i.test(v.lang)), v = f.find(v => /fr.?FR/i.test(v.lang) && /google|natural|premium|enhanced/i.test(v.name)) || f.find(v => /fr.?FR/i.test(v.lang)) || f[0];
  if (vs.length && !v) return bad();
  syn.cancel(); const u = new SpeechSynthesisUtterance(voice(t)); u.lang = 'fr-FR'; if (v) u.voice = v; u.rate = slow ? .6 : .9; u.onend = ok;
  u.onerror = e => /interrupted|canceled/.test(e.error) ? ok() : bad(); syn.speak(u) });
async function chain(list) { const me = ++playId; for (const t of list) { if (me != playId) return; await speak(t); await new Promise(r => setTimeout(r, 700)) } }
const one = (t, s) => { playId++; return speak(t, s) };

/* 화면 상태와 주소: #letters #day-3 #book-d3-a #words-3 #find #dalf */
const today = () => DAYS.find(d => !S.done[d.d])?.d || 20;
const TABS = [['letters', '알파벳'], ['day', '오늘 공부'], ['book', '문제집'], ['words', '단어장'], ['find', '표현 찾기'], ['dalf', 'DALF C1']];
const U = { tab: 'day', day: today(), step: 0, book: 'cover', words: 'all', hide: '', mode: 'list' };
let quiz = null, card = null;
const D = () => DAYS[U.day - 1], C = s => STAGES[s].color;
const BOOK = [['cover', '표지', ['cover']], ['guide', '공부 방법과 소리표', ['guide']], ['alpha', '알파벳과 기호', ['alpha-1', 'alpha-2', 'alpha-3']], ...DAYS.map(d => ['d' + d.d, d.t, ['a', 'b', 'w'].map(k => `d${d.d}-${k}`)]), ['answer', '정답', ['answer-1', 'answer-2', 'answer-3', 'answer-4']], ['pocket', '여행 가방용 한 장', ['pocket']]];
const here = () => U.tab == 'day' ? 'day-' + U.day : U.tab == 'book' ? 'book-' + U.book : U.tab == 'words' ? 'words-' + U.words : U.tab;
const link = (h, icon, text) => `<a href="#${h}" ${h == here() ? 'aria-current="true"' : ''}><i>${icon}</i><span>${text}</span></a>`;
const dayPdf = d => `href="pdf/day-${pad(d)}.pdf" download="프랑스어 ${d}일차.pdf"`;

function frame() {
  const t = today(), n = Object.keys(S.done).length, a = $('pdfToday');
  $('prog').textContent = n >= 20 ? '20일을 모두 마쳤어요. 복습 카드로 다져요.' : `오늘 할 분량: ${t}일차 ${DAYS[t - 1].t} · 20일 가운데 ${n}일 마쳤어요.`;
  a.href = `pdf/day-${pad(t)}.pdf`; a.download = `프랑스어 ${t}일차.pdf`;
  $('tabs').innerHTML = TABS.map(([k, v]) => `<a href="#${k == 'day' ? 'day-' + U.day : k == 'book' ? 'book-' + U.book : k == 'words' ? 'words-' + U.words : k}" ${k == U.tab ? 'aria-current="page"' : ''}>${v}</a>`).join('');
  const on = $('tabs').querySelector('[aria-current]'); if (on) $('tabs').scrollLeft = on.offsetLeft - 60;
  const T = U.tab == 'letters' || U.tab == 'find' || U.tab == 'dalf' ? 'day' : U.tab, side = $('side'), y = side.scrollTop;
  const days = STAGES.map((s, i) => `<h3>${s.k} ${s.name}</h3>${DAYS.filter(d => d.s == i && !(T == 'words' && d.test)).map(d => link(T == 'book' ? 'book-d' + d.d : T + '-' + d.d, S.done[d.d] ? '✓' : d.d, d.t)).join('')}`).join('');
  const front = T == 'book' ? BOOK.slice(0, 3).map(b => link('book-' + b[0], '·', b[1])).join('') : T == 'words' ? link('words-all', '·', '전체 단어') + link('words-star', '★', '별표한 단어') + link('words-mine', '+', '내가 추가한 단어') : link('letters', 'Aa', '알파벳과 소리');
  const back = T == 'book' ? '<h3>맨 뒤</h3>' + BOOK.slice(-2).map(b => link('book-' + b[0], '·', b[1])).join('') : '';
  const open = innerWidth > 820;
  side.innerHTML = `<details ${open ? 'open' : ''}><summary>목차</summary><nav aria-label="목차">${front}${days}${back}</nav></details>`; side.scrollTop = y;
}
const row = (x, o = {}) => `<div class="row ${o.show ? 'w' : ''}"><div data-see><div class="fr" lang="fr">${esc(x.fr)}</div><div class="pr">${esc(x.pr || '')}</div><div class="ko">${esc(x.ko)}</div></div><div class="btns"><button data-say="${esc(x.fr)}" aria-label="${esc(x.q)} 듣기">듣기</button><button data-say="${esc(x.fr)}" data-slow="1" aria-label="${esc(x.q)} 천천히 듣기">천천히</button>${o.star ? `<button class="star" data-star="${x.id}" aria-pressed="${!!S.star[x.id]}" aria-label="${esc(x.fr)} 별표">★</button>` : ''}${o.del ? `<button data-del="${x.id}" aria-label="${esc(x.fr)} 지우기">지우기</button>` : ''}${o.show ? `<button data-show="${x.id}" aria-label="${esc(x.q)} 크게 보여 주기">크게</button>` : ''}</div></div>`;

const V = {
letters() { return `<div class="title"><div><h2>알파벳 26자</h2><p>누르면 글자 이름과 예시 단어를 읽어 줘요.</p></div><a class="btn" href="pdf/french-alphabet.pdf" download="프랑스어 알파벳.pdf">알파벳 PDF 저장</a></div>
<div class="abc">${ALPHA.map(([c, n, w, p, k]) => `<button data-abc="${c}"><span class="fr" lang="fr">${c}${c.toLowerCase()}</span><b>${n}</b><small>${esc(w)} ${p} · ${k}</small></button>`).join('')}</div>
<h3 style="font-size:24px">글자 위의 기호</h3><div>${ACCENTS.map(([c, n, d, w, p, k]) => `<div class="row"><div><div class="fr">${c}</div><div class="pr">${n}</div><div class="ko">${d} · ${w} ${p} (${k})</div></div><button data-say="${esc(w)}" aria-label="${esc(w)} 듣기">듣기</button></div>`).join('')}</div>
<h3 style="font-size:24px;margin-top:34px">글자 묶음은 이렇게 읽어요</h3><p class="ko" style="margin:4px 0">r은 “ㅎ”으로 적었지만 목 안쪽을 살짝 긁는 소리예요.</p><div class="snd">${SOUNDS.map(([a, b, c]) => { const w = c.split(/의 | [가-힣]/)[0]; return `<div class="row"><div><div class="fr">${a}</div><div class="pr">${b}</div><div class="ko">${c}</div></div><button data-say="${esc(w)}" aria-label="${esc(w)} 듣기">듣기</button></div>` }).join('')}</div>
<div class="foot"><a class="btn go" href="#day-1">1일차 시작하기</a></div>` },
day() { const d = D(), st = steps(d); return `<div class="title"><div><h2>${d.d}일차 ${d.t}</h2><p>${d.goal}</p></div><a class="btn" ${dayPdf(d.d)}>${d.d}일차 PDF 저장</a></div><div class="steps">${st.map((t, i) => `<button data-step="${i}" aria-pressed="${i == U.step}">${t}</button>`).join('')}</div><div id="part">${B[st[U.step]](d)}</div>` },
book() { const i = BOOK.findIndex(b => b[0] == U.book), b = BOOK[i], p = BOOK[i - 1], n = BOOK[i + 1], d = /^d(\d+)$/.exec(b[0]);
  const nav = `<div class="pn">${p ? `<a class="btn" href="#book-${p[0]}">이전</a>` : '<span></span>'}${n ? `<a class="btn" href="#book-${n[0]}">다음</a>` : ''}</div>`;
  return `<div class="title"><h2>${d ? d[1] + '일차 ' : ''}${b[1]}</h2>${d ? `<a class="btn" ${dayPdf(d[1])}>${d[1]}일차 PDF 저장</a>` : b[0] == 'alpha' ? '<a class="btn" href="pdf/french-alphabet.pdf" download="프랑스어 알파벳.pdf">알파벳 PDF 저장</a>' : b[0] == 'pocket' ? '<a class="btn" href="pdf/french-card.pdf" download="프랑스어 여행 가방용 한 장.pdf">이 한 장 PDF 저장</a>' : ''}</div>${nav}${b[2].map(id => { const s = SHEET.all.find(x => x.id == id); return `<div class="sheet" aria-label="${s.name}"><div>${s.html}</div></div>` }).join('')}${nav}` },
words() { const L = list(), name = U.words == 'all' ? '전체 단어' : U.words == 'star' ? '별표한 단어' : U.words == 'mine' ? '내가 추가한 단어' : `${U.words}일차 단어`;
  const due = Object.keys(S.cards).filter(k => S.cards[k].due <= day0() && by(k)).length;
  const m = [['list', '목록'], ['quiz', '퀴즈'], ['card', `복습 카드 ${due}`]];
  const body = U.mode == 'card' ? cardHtml() : U.mode == 'quiz' ? (L.length < 1 ? '<p>먼저 단어를 담아 주세요.</p>' : (quiz?.scope == 'w' + U.words ? '' : make(mix(L).slice(0, 10), 'w' + U.words, 1), `<div id="part">${qhtml()}</div>`)) :
    `<div class="tools"><button data-hide="hk" aria-pressed="${U.hide == 'hk'}">뜻 가리기</button><button data-hide="hf" aria-pressed="${U.hide == 'hf'}">프랑스어 가리기</button><button data-allw>이어 듣기</button></div>${U.hide ? '<p class="ko" style="margin:0">가린 칸을 누르면 보여요.</p>' : ''}
${U.words == 'mine' ? `<form class="add" id="add"><input id="nf" placeholder="프랑스어" aria-label="프랑스어" lang="fr" autocapitalize="off" required><input id="np" placeholder="발음 (없어도 돼요)" aria-label="발음"><input id="nk" placeholder="뜻" aria-label="뜻" required><button class="go">단어 추가</button></form>` : ''}
<div class="${U.hide}">${L.map(x => row(x, { star: 1, del: U.words == 'mine' })).join('') || `<p>${U.words == 'star' ? '단어 옆의 ★을 누르면 여기 모여요.' : '여행하다 만난 단어를 여기에 적어 두세요.'}</p>`}</div>`;
  return `<div class="title"><div><h2>${name}</h2><p>${L.length}개 · le는 남성, la는 여성 단어예요</p></div><a class="btn" href="pdf/french-words.pdf" download="프랑스어 단어장.pdf">단어장 PDF 저장</a></div><div class="steps">${m.map(([k, t]) => `<button data-mode="${k}" aria-pressed="${U.mode == k}">${t}</button>`).join('')}</div>${body}` },
find() { return `<div class="title"><div><h2>표현 찾기</h2><p>우리말이나 프랑스어로 찾으세요. “크게”를 누르면 상대에게 화면을 보여 줄 수 있어요.</p></div><a class="btn" href="pdf/french-card.pdf" download="프랑스어 여행 가방용 한 장.pdf">여행용 한 장 PDF</a></div><input id="q" type="search" style="width:100%;margin-top:14px" placeholder="예: 화장실, 계산서, gare" aria-label="표현 찾기"><div id="hits"></div>` },
dalf() { const lv = [['A1', 60, 100, '발음, 현재형, 기본 어휘. 이 학습지가 앞부분이에요'], ['A2', 160, 200, '과거와 미래, 일상 대화'], ['B1', 360, 400, '의견 말하기, 쉬운 기사'], ['B2', 560, 650, '논증하는 글, 뉴스와 토론. DELF B2를 중간 목표로 추천해요'], ['C1', 810, 950, '자료 요약, 발표, 학술적인 글']];
  return `<h2 style="font-size:32px">DALF C1까지</h2><p>C1 시험의 이름은 DALF예요. DELF는 A1부터 B2까지예요. 이 20일은 A1으로 가는 첫걸음이고, 아래는 단계마다 쌓이는 수업 시간이에요.</p>
<div class="lv">${lv.map(([k, a, b, t]) => `<div><b>${k}</b><i style="width:${b / 9.5}%"></i><span><strong>누적 ${a}~${b}시간</strong> · ${t}</span></div>`).join('')}</div>
<h3 style="font-size:24px">시험 구성</h3><div class="scroll"><table><thead><tr><th>영역</th><th>시간</th><th>하는 일</th></tr></thead><tbody><tr><td>듣기</td><td>40분</td><td>자료를 듣고 답하기 2문제</td></tr><tr><td>읽기</td><td>50분</td><td>글을 읽고 답하기 1문제</td></tr><tr><td>쓰기</td><td>2시간 30분</td><td>220~240단어 요약, 250단어 이상의 글</td></tr><tr><td>말하기</td><td>30분 (준비 1시간)</td><td>발표하고 질문에 답하기</td></tr></tbody></table></div>
<p>100점 가운데 50점 이상이면 합격이고, 영역마다 25점 중 5점은 넘겨야 해요. 접수 전에 아래 공식 안내를 다시 확인하세요.</p><p>출처: <a style="color:var(--link)" href="https://www.france-education-international.fr/article/dalf-c1">France Éducation international, DALF C1</a> · <a style="color:var(--link)" href="https://afleeds.org.uk/faq">Alliance Française Leeds, 단계별 수업 시간</a></p>` }
};
const steps = d => d.test ? ['퀴즈', '받아쓰기', '대화'] : ['표현', '단어', '퀴즈', '대화'];
const toStep = (d, n, t) => `<button class="go" data-step="${steps(d).indexOf(n)}">${t}</button>`;
const B = {
'표현': d => `${PH.filter(x => x.d == d.d).map(x => row(x)).join('')}<div class="tip"><b>알아 두기</b> ${esc(d.tip)}</div><div class="foot"><button data-all>모두 이어 듣기</button>${toStep(d, '단어', '단어 보기')}</div>`,
'단어': d => `${WD.filter(x => x.d == d.d).map(x => row(x, { star: 1 })).join('')}<div class="foot"><button data-allw>모두 이어 듣기</button>${toStep(d, '퀴즈', '퀴즈 풀기')}</div>`,
'퀴즈': d => { if (quiz?.scope != d.d) make(d.test ? null : [...PH.filter(x => x.d == d.d)], d.d); return qhtml() },
'받아쓰기': d => `<p>학습지 뒷면 4번과 같은 문장이에요. 종이에 먼저 쓰고 여기서 확인해도 좋아요.</p>${DICT[d.d].map((t, i) => `<div class="dict"><button data-say="${esc(t)}">${i + 1}번 듣기</button><button data-say="${esc(t)}" data-slow="1">천천히</button><input id="dict${i}" aria-label="${i + 1}번 받아쓰기" lang="fr" autocapitalize="off" autocomplete="off" spellcheck="false"><button data-chk="${i}">확인</button><p id="dr${i}" role="status"></p></div>`).join('')}<div class="foot">${toStep(d, '대화', '대화하기')}</div>`,
'대화': d => `<p>${d.role ? '<b>역할극</b> ' + d.role : '파란 말풍선이 내 차례예요. 우리말을 보고 먼저 말한 다음 확인하세요.'}</p><button data-talk>대화 전체 듣기</button>${d.talk.map(([w, f, k], i) => `<div class="turn ${w}"><small>${w == 'A' ? '상대' : '나'} · ${esc(k)}</small>${w == 'A' ? `<div class="fr" lang="fr">${esc(pl(f))}</div><button data-say="${esc(pl(f))}">듣기</button>` : `<div class="fr" lang="fr" id="t${i}" hidden>${esc(pl(f))}</div><button data-rev="${i}" data-say="${esc(pl(f))}">말했어요, 확인</button>`}</div>`).join('')}<div class="foot"><a class="btn" href="#book-d${d.d}">문제집 보기</a>${d.d < 20 ? `<a class="btn go" href="#day-${d.d + 1}">${d.d + 1}일차로 가기</a>` : ''}</div>`
};
const list = () => U.words == 'all' ? WD : U.words == 'star' ? [...WD, ...mine()].filter(x => S.star[x.id]) : U.words == 'mine' ? mine() : WD.filter(x => x.d == U.words);

/* 퀴즈 */
const isW = w => /[\wÀ-ÿ]/.test(w), kind = x => !x.w && x.fr.split(' ').filter(isW).length >= 3 ? 'order' : 'pick';
function make(p, scope, words) { const d = DAYS[scope - 1]; let q;
  if (words) q = p.map((x, i) => ({ x: x.id, k: i % 2 ? 'pick' : 'hear' }));
  else if (d.test) { const f = a => a.filter(x => d.d == 20 || x.s == d.s); q = mix([...mix(f(PH)).slice(0, 10), ...mix(f(WD)).slice(0, 8)]).map((x, i) => ({ x: x.id, k: i % 2 ? kind(x) : 'hear' })) }
  else q = [...mix(p).map(x => ({ x: x.id, k: 'hear' })), ...mix(p).map(x => ({ x: x.id, k: kind(x) })), ...mix(WD.filter(x => x.d == d.d)).slice(0, 6).map((x, i) => ({ x: x.id, k: i % 2 ? 'pick' : 'hear' }))];
  quiz = { scope, words, q, i: 0, miss: 0, n: q.length }; prep() }
const uniq = (a, k) => a.filter((x, i) => a.findIndex(y => y[k] == x[k]) == i);
function prep() { const c = quiz.q[quiz.i]; quiz.res = null; quiz.pick = []; if (!c) return; const x = by(c.x);
  if (c.k == 'order') quiz.o = mix(x.fr.split(' ').filter(isW));
  else { const k = c.k == 'hear' ? 'q' : 'fr', P = x.w ? WD : PH; quiz.o = mix(uniq([x, ...mix(P.filter(y => y.d == x.d && y.id != x.id)), ...mix(P.filter(y => y.d != x.d))].filter(y => y == x || y.id == x.id || (y.fr != x.fr && y.q != x.q)), k).slice(0, 4).map(y => y.id)) } }
function qhtml() { const z = quiz, c = z.q[z.i];
  if (!c) return `<div class="quiz"><h3>${z.miss ? '잘했어요!' : '모두 맞혔어요!'}</h3><p>${z.n}문제 가운데 ${z.n - z.miss}개를 한 번에 맞혔어요. ${z.miss ? '틀린 말은 단어장의 복습 카드에 넣어 두었어요.' : ''}</p><div class="foot"><button data-again>다시 풀기</button>${z.words ? '' : D().test ? toStep(D(), '받아쓰기', '받아쓰기') : toStep(D(), '대화', '대화하기')}</div></div>`;
  const x = by(c.x), R = z.res; let b;
  if (c.k == 'order') b = `<h3>${esc(x.q)}</h3><div class="tiles slot" aria-label="내 답">${z.pick.map((i, n) => `<button class="fr" data-un="${n}" ${R ? 'disabled' : ''}>${esc(z.o[i])}</button>`).join('')}</div><div class="tiles">${z.o.map((w, i) => z.pick.includes(i) ? '' : `<button class="fr" data-tile="${i}" ${R ? 'disabled' : ''}>${esc(w)}</button>`).join('')}</div>${R ? '' : `<div class="foot"><button class="go" data-ordchk ${z.pick.length == z.o.length ? '' : 'disabled'}>확인</button></div>`}`;
  else b = (c.k == 'hear' ? `<h3>듣고 뜻을 고르세요</h3><button class="go" data-say="${esc(x.fr)}">소리 듣기</button> <button data-say="${esc(x.fr)}" data-slow="1">천천히</button>` : `<h3>“${esc(x.q)}”를 프랑스어로 고르세요</h3>`) + `<div class="opts">${z.o.map(id => { const y = by(id); return `<button data-opt="${id}" ${R ? 'disabled' : ''} class="${c.k == 'hear' ? '' : 'fr '}${R ? (id == x.id ? 'right' : id == R.a ? 'wrong' : '') : ''}">${esc(c.k == 'hear' ? y.q : y.fr)}</button>` }).join('')}</div>`;
  return `<div class="quiz"><div class="bar"><i style="width:${z.i / z.q.length * 100}%"></i></div>${b}${R ? `<p class="fb" role="status" style="color:var(${R.ok ? '--ok' : '--no'})">${R.ok ? '맞았어요!' : '아쉬워요. 조금 뒤에 다시 나와요.'}</p><p style="margin:4px 0"><span class="fr" lang="fr" style="font-size:20px;font-weight:700">${esc(x.fr)}</span><br>${esc(x.pr || '')} · ${esc(x.q)}</p><div class="foot"><button class="go" data-next id="nx">다음</button></div>` : ''}</div>` }
const GAP = [0, 1, 3, 7, 14];
function mark(id, ok) { const o = S.cards[id] || { b: 0 }, b = ok ? Math.min(4, o.b + 1) : 0; S.cards[id] = { b, t: Date.now(), due: day0() + GAP[b] }; save() }
function answer(ok, a) { const z = quiz, c = z.q[z.i]; z.res = { ok, a }; if (!c.r) { if (!ok) z.miss++; const o = S.cards[c.x]; if (!ok || !o || o.due <= day0()) mark(c.x, ok) } if (!ok) z.q.push({ ...c, r: 1 }); part(); $('nx')?.focus({ preventScroll: true }); one(by(c.x).fr) }
const part = () => { $('part').innerHTML = qhtml() };
function cardHtml() { const seen = Object.keys(S.cards).map(by).filter(Boolean), due = seen.filter(x => S.cards[x.id].due <= day0());
  if (!seen.length) return '<p>퀴즈를 풀면 그 말이 여기 쌓여요. 틀린 말은 바로, 맞힌 말은 1일·3일·7일·14일 뒤에 다시 나와요.</p>';
  if (!due.length) return `<p>오늘 복습을 다 했어요. 모은 말은 ${seen.length}개예요. 내일 다시 들러 보세요.</p>`;
  if (!card || !due.some(x => x.id == card.id)) card = { id: mix(due)[0].id, open: false }; const x = by(card.id);
  return `<div class="quiz card"><p>남은 카드 ${due.length}장 · 프랑스어로 먼저 소리 내어 말해 보세요</p><div class="big">${esc(x.q)}</div>${card.open ? `<div class="fr" lang="fr">${esc(x.fr)}</div><p>${esc(x.pr || '')}</p><div class="foot"><button data-say="${esc(x.fr)}">다시 듣기</button><button data-know="0">아직이에요</button><button class="go" data-know="1">말했어요</button></div>` : '<div class="foot"><button class="go" data-open>정답 보기</button></div>'}</div>` }

const flat = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/œ/g, 'oe').replace(/\(\w+\)/g, '').replace(/[’'\-.,!?]/g, ' ').replace(/\s+/g, ' ').trim();
function hits() { const raw = $('q').value.trim(), v = flat(raw), f = a => a.filter(x => !raw || x.ko.includes(raw) || (v && flat(x.fr).includes(v)) || (x.pr || '').includes(raw)), r = f(PH), w = raw ? f([...WD, ...mine()]) : [];
  $('hits').innerHTML = (r.length || w.length) ? STAGES.map((s, i) => { const a = r.filter(x => x.s == i); return a.length ? `<h3 style="font-size:23px;margin:28px 0 4px">${s.name}</h3>${a.map(x => row(x, { show: 1 })).join('')}` : '' }).join('') + (w.length ? `<h3 style="font-size:23px;margin:28px 0 4px">단어</h3>${w.map(x => row(x, { show: 1 })).join('')}` : '') : '<p>찾는 말이 없어요. 더 짧은 낱말로 찾아 보세요.</p>' }
const fit = () => document.querySelectorAll('.sheet').forEach(s => { const k = s.clientWidth / 794; s.style.height = 1123 * k + 'px'; s.firstChild.style.transform = `scale(${k})` });
function draw() { frame(); view.innerHTML = V[U.tab](); if (U.tab == 'find') hits(); if (U.tab == 'book') fit() }
new ResizeObserver(fit).observe(view);

let first = true;
function route() { const h = location.hash.slice(1), [t, ...r] = h.split('-'), a = r.join('-'); playId++; syn?.cancel();
  if (TABS.some(x => x[0] == t)) { U.tab = t;
    if (t == 'day' && DAYS[a - 1]) { if (U.day != a) { U.step = 0; quiz = null } U.day = +a }
    if (t == 'book' && BOOK.some(b => b[0] == a)) U.book = a;
    if (t == 'words') { const w = WORDS[a] || ['all', 'star', 'mine'].includes(a) ? a : U.words; if (w != U.words) { U.words = w; quiz = null; U.mode = 'list' } } }
  draw(); if (!first) { const y = $('tabs').offsetTop; if (scrollY > y || innerWidth <= 820) scrollTo(0, y); view.focus({ preventScroll: true }) } first = false }
addEventListener('hashchange', route);

document.addEventListener('input', e => { if (e.target.id == 'q') hits() });
document.addEventListener('submit', e => { if (e.target.id != 'add') return; e.preventDefault(); const v = i => $(i).value.trim(); if (!v('nf') || !v('nk')) return; S.mine.unshift({ id: 'm' + Date.now(), fr: v('nf'), pr: v('np'), ko: v('nk') }); save(); draw(); $('nf').focus() });
document.addEventListener('keydown', e => { if (e.key == 'Enter' && /^dict/.test(e.target.id)) e.target.nextElementSibling.click() });
document.addEventListener('click', e => {
  const s = e.target.closest('[data-see]'); if (s && U.hide) return void s.parentNode.classList.toggle('see');
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if ('rev' in t) { $('t' + t.rev).hidden = false; b.textContent = '다시 듣기' }
  if (t.say) return void one(t.say, t.slow);
  if (t.abc) { const a = ALPHA.find(x => x[0] == t.abc); return void chain([a[0], a[2]]) }
  if (t.step) { playId++; U.step = +t.step; if (quiz && !quiz.q[quiz.i]) quiz = null; draw(); return }
  if (t.mode) { U.mode = t.mode; quiz = null; card = null; return draw() }
  if (t.hide) { U.hide = U.hide == t.hide ? '' : t.hide; return draw() }
  if (t.star) { if (S.star[t.star]) delete S.star[t.star]; else S.star[t.star] = 1; save(); b.setAttribute('aria-pressed', !!S.star[t.star]); return }
  if (t.del) { S.mine = S.mine.filter(x => x.id != t.del); delete S.star[t.del]; delete S.cards[t.del]; save(); return draw() }
  if ('all' in t) return void chain(PH.filter(x => x.d == U.day).map(x => x.fr));
  if ('allw' in t) return void chain((U.tab == 'day' ? WD.filter(x => x.d == U.day) : list()).map(x => x.fr));
  if ('talk' in t) return void chain(D().talk.map(x => x[1]));
  if (t.show) { const x = by(t.show); $('showfr').textContent = x.fr; $('showko').textContent = x.ko; return $('show').showModal() }
  if (b.id == 'showx') return $('show').close();
  if ('chk' in t) { const a = DICT[U.day][t.chk], v = $('dict' + t.chk).value, p = $('dr' + t.chk), x = PH.find(y => y.fr == a); if (!v.trim()) { p.textContent = '먼저 들은 말을 적어 보세요.'; return } const ok = flat(v) == flat(a); p.style.color = `var(${ok ? '--ok' : '--no'})`; p.textContent = (ok ? '맞았어요! ' : '정답: ') + a + ' · ' + x.q; return }
  if ('again' in t) { quiz = null; return draw() }
  if (t.opt) return answer(t.opt == quiz.q[quiz.i].x, t.opt);
  if (t.tile) { quiz.pick.push(+t.tile); return part() }
  if (t.un) { quiz.pick.splice(+t.un, 1); return part() }
  if ('ordchk' in t) { const x = by(quiz.q[quiz.i].x); return answer(quiz.pick.map(i => quiz.o[i]).join(' ') == x.fr.split(' ').filter(isW).join(' ')) }
  if ('next' in t) { quiz.i++; prep(); if (!quiz.q[quiz.i] && !quiz.words) { S.done[quiz.scope] = S.done[quiz.scope] || day0(); save(); frame() } part(); const c = quiz.q[quiz.i]; if (c?.k == 'hear') one(by(c.x).fr); return }
  if ('open' in t) { card.open = true; draw(); return void one(by(card.id).fr) }
  if (t.know) { mark(card.id, +t.know); card = null; return draw() }
});
route();
}
