{
const $ = i => document.getElementById(i), view = $('view');
const esc = s => String(s).replace(/’/g, "'").replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const pl = s => s.replace(/[\[\]]/g, '').replace(/’/g, "'"), voice = s => pl(s).replace(/\(\w+\)/g, '');
const mean = s => s.replace(/ \([^)]*=[^)]*\)/, '');
const pad = n => String(n).padStart(2, '0');
const SHEET = buildSheets(), DICT = SHEET.dict;
const PH = DAYS.filter(d => !d.test).flatMap(D => D.items.map((x, i) => ({ id: D.d + '-' + i, d: D.d, s: D.s, fr: pl(x[0]), pr: x[1], ko: x[2], q: mean(x[2]) })));
const WD = Object.entries(WORDS).flatMap(([d, a]) => a.map((x, i) => ({ id: 'w' + d + '-' + i, d: +d, s: DAYS[d - 1].s, fr: x[0], pr: x[1], ko: x[2], q: x[2], w: 1 })));
const COURSE = parseCourse(RAW, OUTLINE), CH = {}, SEC = {};
for (const p of COURSE) for (const c of p.ch) { CH[c.n] = c; c.sec.forEach(s => SEC[s.id] = s) }
const CS = buildCourse(COURSE), OPT = PATH.length - 1;
const ORDER = PATH.flatMap(([, , c], i) => c.flatMap(n => CH[n].sec.map(s => ({ s, opt: i == OPT })))), MAIN = ORDER.filter(x => !x.opt).map(x => x.s);
const known = new Set(WD.map(x => x.fr));
for (const [, , c] of PATH) for (const n of c) CH[n].words.forEach((w, i) => { if (known.has(w[0])) return; known.add(w[0]); WD.push({ id: `c${n}-${i}`, c: n, d: -n, s: 9, fr: w[0], pr: w[1], ko: w[2], q: w[2], w: 1 }) });
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]] } return a };
const day0 = () => { const n = new Date; return Math.round(Date.UTC(n.getFullYear(), n.getMonth(), n.getDate()) / 864e5) };

/* 기록 */
const KEY = 'fr20';
let S = { done: {}, cards: {}, star: {}, mine: [], sec: {}, ans: {}, note: {}, ord: 'path' };
try { S = { ...S, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)) } catch {} };
const mine = () => S.mine.map(m => ({ ...m, d: 0, s: -1, q: m.ko, w: 1 }));
const IDX = {}; for (const x of [...PH, ...WD]) IDX[x.id] = x;
const by = id => IDX[id] || mine().find(x => x.id == id) || EX.find(x => x.id == id);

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
const todo = () => { const r = MAIN.filter(s => !S.sec[s.id]); return r.length ? r.slice(0, 2) : MAIN.slice(-2) };
const TABS = [['letters', '알파벳'], ['today', '오늘 공부'], ['course', '전체 과정'], ['day', '여행 20일'], ['book', '문제집'], ['words', '단어장'], ['find', '표현 찾기'], ['verbs', '동사표'], ['dalf', 'DALF C1']];
const U = { tab: 'today', day: today(), step: 0, book: 'c' + todo()[0].ch, words: 'all', hide: '', mode: 'list', course: todo()[0].id, verb: 0, more: 100 };
let quiz = null, card = null;
const D = () => DAYS[U.day - 1], C = s => STAGES[s].color;
const cbook = n => ['c' + n, CH[n].t, CS.ch[n].map(x => x.id)], ALLSHEET = {};
for (const x of [...SHEET.all, ...Object.values(CS.ch).flat(), ...CS.verbs]) ALLSHEET[x.id] = x;
const BOOK = [...Object.keys(CH).map(cbook), ['verbs', '동사표', CS.verbs.map(x => x.id)], ['cover', '표지', ['cover']], ['guide', '공부 방법과 소리표', ['guide']], ['alpha', '알파벳과 기호', ['alpha-1', 'alpha-2', 'alpha-3']], ...DAYS.map(d => ['d' + d.d, d.t, ['a', 'b', 'w'].map(k => `d${d.d}-${k}`)]), ['answer', '정답', ['answer-1', 'answer-2', 'answer-3', 'answer-4']], ['pocket', '여행 가방용 한 장', ['pocket']]];
const here = () => U.tab == 'day' ? 'day-' + U.day : U.tab == 'book' ? 'book-' + U.book : U.tab == 'words' ? 'words-' + U.words : U.tab == 'course' ? 'course-' + U.course : U.tab;
const link = (h, icon, text) => `<a href="#${h}" ${h == here() ? 'aria-current="true"' : ''}><i>${icon}</i><span>${text}</span></a>`;
const dayPdf = d => `href="pdf/day-${pad(d)}.pdf" download="프랑스어 ${d}일차.pdf"`;

const tabHash = k => k == 'day' ? 'day-' + U.day : k == 'book' ? 'book-' + U.book : k == 'words' ? 'words-' + U.words : k == 'course' ? 'course-' + U.course : k;
function chapNav(kind) {
  const cur = U.tab == 'course' ? CH[+U.course.split('-')[0]].n : U.tab == 'book' && /^c\d/.test(U.book) ? +U.book.slice(1) : U.tab == 'words' && /^c\d/.test(U.words) ? +U.words.slice(1) : 0;
  const one = n => { const c = CH[n], d = c.sec.every(s => S.sec[s.id]) ? '✓ ' : ''; if (kind != 'course') return link(kind + '-c' + n, d ? '✓' : n, c.t);
    return `<details ${n == cur ? 'open data-on' : ''}><summary>${d}${n}. ${c.t}</summary>${link('course-' + n, '·', '단어와 한눈에 보기')}${c.sec.map(s => link('course-' + s.id, S.sec[s.id] ? '✓' : s.id.split('-')[1], s.t)).join('')}</details>` };
  const g = S.ord == 'path' ? PATH.map(([l, t, c], i) => `<h3>${i + 1}. ${t} <small>${l}</small></h3>${c.map(one).join('')}`) : COURSE.map(p => `<h3>${p.n}. ${p.t} <small>${p.lv}</small></h3>${p.ch.map(c => one(c.n)).join('')}`);
  return `<div class="tog"><button data-ord="path" aria-pressed="${S.ord == 'path'}">추천 순서</button><button data-ord="toc" aria-pressed="${S.ord != 'path'}">목차 순서</button></div>${g.join('')}`;
}
function frame() {
  const n = MAIN.filter(s => S.sec[s.id]).length, t = todo();
  $('prog').textContent = `오늘 할 분량: ${t.map(s => s.id + ' ' + s.t).join(', ')} · ${MAIN.length}개 가운데 ${n}개 마쳤어요.`;
  $('tabs').innerHTML = TABS.map(([k, v]) => `<a href="#${tabHash(k)}" ${k == U.tab ? 'aria-current="page"' : ''}>${v}</a>`).join('');
  const on = $('tabs').querySelector('[aria-current]'); if (on) $('tabs').scrollLeft = on.offsetLeft - 60;
  const T = ['day', 'book', 'words'].includes(U.tab) ? U.tab : 'course', side = $('side'), y = side.scrollTop;
  const days = k => STAGES.map((s, i) => `<h3>${s.k} ${s.name}</h3>${DAYS.filter(d => d.s == i && !(k == 'words' && d.test)).map(d => link(k == 'book' ? 'book-d' + d.d : k + '-' + d.d, S.done[d.d] ? '✓' : d.d, d.t)).join('')}`).join('');
  const fold = (t, h, o) => `<details ${o ? 'open data-on' : ''}><summary>${t}</summary>${h}</details>`;
  const trip = k => fold('여행 20일', days(k), k == 'book' ? /^(d\d|cover|guide|alpha|answer|pocket)/.test(U.book) : +U.words > 0);
  const inner = T == 'day' ? days('day') : T == 'words' ? link('words-all', '·', '전체 단어') + link('words-star', '★', '별표한 단어') + link('words-mine', '+', '내가 추가한 단어') + trip('words') + chapNav('words') :
    T == 'book' ? link('book-alpha', 'Aa', '알파벳과 기호') + fold('여행 20일', link('book-cover', '·', '표지') + link('book-guide', '·', '공부 방법과 소리표') + days('book') + link('book-answer', '·', '정답') + link('book-pocket', '·', '여행 가방용 한 장'), /^(d\d|cover|guide|answer|pocket)/.test(U.book)) + chapNav('book') + link('book-verbs', '·', '동사표') : link('letters', 'Aa', '알파벳과 소리') + link('today', '●', '오늘 공부') + chapNav('course');
  const was = side.querySelector('details')?.open, open = innerWidth > 820;
  side.innerHTML = `<details id="toc" ${open ? 'open' : ''}><summary>목차</summary><nav aria-label="목차">${inner}</nav></details>`; side.scrollTop = y;
  const k = side.querySelector('[aria-current]'); if (open && k) { const r = k.offsetTop - side.scrollTop; if (r < 40 || r > side.clientHeight - 60) side.scrollTop = k.offsetTop - side.clientHeight / 2 }
}
const row = (x, o = {}) => `<div class="row ${o.show ? 'w' : ''}"><div data-see><div class="fr" lang="fr">${esc(x.fr)}</div><div class="pr">${esc(x.pr || '')}</div><div class="ko">${esc(x.ko)}</div></div><div class="btns">${o.nosay ? '' : `<button data-say="${esc(x.fr)}" aria-label="${esc(x.q)} 듣기">듣기</button><button data-say="${esc(x.fr)}" data-slow="1" aria-label="${esc(x.q)} 천천히 듣기">천천히</button>`}${o.star ? `<button class="star" data-star="${x.id}" aria-pressed="${!!S.star[x.id]}" aria-label="${esc(x.fr)} 별표">★</button>` : ''}${o.del ? `<button data-del="${x.id}" aria-label="${esc(x.fr)} 지우기">지우기</button>` : ''}${o.show ? `<button data-show="${x.id}" aria-label="${esc(x.q)} 크게 보여 주기">크게</button>` : ''}</div></div>`;

const V = {
letters() { return `<div class="title"><div><h2>알파벳 26자</h2><p>누르면 글자 이름과 예시 단어를 읽어 줘요.</p></div><a class="btn" href="pdf/french-alphabet.pdf" download="프랑스어 알파벳.pdf">알파벳 PDF 저장</a></div>
<div class="abc">${ALPHA.map(([c, n, w, p, k]) => `<button data-abc="${c}"><span class="fr" lang="fr">${c}${c.toLowerCase()}</span><b>${n}</b><small>${esc(w)} ${p} · ${k}</small></button>`).join('')}</div>
<h3 style="font-size:24px">글자 위의 기호</h3><div>${ACCENTS.map(([c, n, d, w, p, k]) => `<div class="row"><div><div class="fr">${c}</div><div class="pr">${n}</div><div class="ko">${d} · ${w} ${p} (${k})</div></div><button data-say="${esc(w)}" aria-label="${esc(w)} 듣기">듣기</button></div>`).join('')}</div>
<h3 style="font-size:24px;margin-top:34px">글자 묶음은 이렇게 읽어요</h3><p class="ko" style="margin:4px 0">r은 “ㅎ”으로 적었지만 목 안쪽을 살짝 긁는 소리예요.</p><div class="snd">${SOUNDS.map(([a, b, c]) => { const w = c.split(/의 | [가-힣]/)[0]; return `<div class="row"><div><div class="fr">${a}</div><div class="pr">${b}</div><div class="ko">${c}</div></div><button data-say="${esc(w)}" aria-label="${esc(w)} 듣기">듣기</button></div>` }).join('')}</div>
<div class="foot"><a class="btn go" href="#today">오늘 공부 하러 가기</a></div>` },
today() { const t = todo(), due = Object.keys(S.cards).filter(k => S.cards[k].due <= day0() && by(k)).length, n = MAIN.filter(s => S.sec[s.id]).length;
  return `<div class="title"><div><h2>오늘 공부</h2><p>하루에 소단원 두 개와 복습 카드. 순서를 따라가면 문법과 회화를 번갈아 배워요.</p></div></div>
<div class="today">${t.map(s => `<a class="les" href="#course-${s.id}"><b>${s.id}</b><span>${esc(s.t)}</span>${S.sec[s.id] ? '✓' : ''}</a>`).join('')}<a class="les" href="#words-all" data-due><b>카드</b><span>복습 카드 ${due}장</span></a><div class="foot"><a class="btn go" href="#course-${t[0].id}">${n ? '이어서 하기' : '시작하기'}</a><button data-pdf>오늘 분량 PDF 저장</button></div></div>
${n ? '' : '<div class="tip"><b>프랑스어가 처음이라면</b> 먼저 <a style="color:var(--link)" href="#letters">알파벳</a>을 보고, 급하게 여행을 간다면 <a style="color:var(--link)" href="#day-1">여행 20일</a>부터 하세요.</div>'}
<h3 class="sub">C1까지 가는 길</h3><div class="road">${PATH.map(([l, t, c], i) => { const a = c.flatMap(x => CH[x].sec), d = a.filter(s => S.sec[s.id]).length; return `<div style="--c:${l == 'C1' ? 'var(--ink)' : LV_COLOR[l]}"><a style="color:inherit" href="#course-${c[0]}">${i + 1}. ${t} (${l})</a><span>${d} / ${a.length}</span><i><u style="width:${d / a.length * 100}%"></u></i></div>` }).join('')}</div><p class="ko">마지막 “선택” 과정은 의전이나 비즈니스가 필요할 때만 하면 돼요. DALF C1에는 없어도 괜찮아요.</p>` },
course() { const [n, k] = U.course.split('-'), c = CH[n], lv = `<span class="lvl" style="background:${lvColor(c.lv)}">${c.lv}</span>`, pdf = `<a class="btn" href="pdf/course-${pad(n)}.pdf" download="프랑스어 ${n}장.pdf">${n}장 PDF 저장</a>`;
  if (!k) return `<p class="crumb">PART ${c.part} ${lv}</p><div class="title"><h2>${n}. ${c.t}</h2>${pdf}</div><h3 class="sub">소단원</h3>${c.sec.map(s => `<a class="btn" style="justify-content:flex-start;margin:4px 0;width:100%" href="#course-${s.id}">${S.sec[s.id] ? '✓ ' : ''}${s.id} ${esc(s.t)}</a>`).join('')}<h3 class="sub">이 장의 단어 ${c.words.length}개</h3>${c.words.map((w, i) => { const x = by(`c${n}-${i}`) || WD.find(y => y.fr == w[0]); return row(x, { star: 1 }) }).join('')}<div class="foot"><a class="btn" href="#words-c${n}">단어 퀴즈 풀기</a><a class="btn go" href="#course-${n}-1">${n}-1 시작하기</a></div>`;
  const s = SEC[U.course], o = orderOf(s), A = S.ans[s.id] || {}, hide = (c.n == 44 || s.id == '58-4' || s.id == '60-3') && !U.show, i = ORDER.findIndex(x => x.s == s), nx = ORDER[i + 1]?.s, pv = ORDER[i - 1]?.s;
  return `<p class="crumb"><a style="color:inherit" href="#course-${n}">${n}장 ${c.t}</a> ${lv}</p><div class="title"><h2>${s.id} ${esc(s.t)}</h2>${pdf}</div>
<div class="tip concept">${s.text.map(t => `<p>${esc(t)}</p>`).join('')}</div>${s.tb.map(r => `<div class="grid fr" style="grid-template-columns:repeat(${r.length > 4 ? 3 : r.length},minmax(0,1fr))">${r.map(x => `<span>${esc(x)}</span>`).join('')}</div>`).join('')}
${s.pass.map((p, j) => `<div class="pass"><h3 lang="fr">${esc(p.t)}</h3>${hide ? '<p style="font-family:inherit">먼저 글 없이 두 번 들으세요. 아래 문제를 푼 뒤에 글을 보세요.</p>' : p.p.map(t => `<p class="fr" lang="fr">${esc(t)}</p>`).join('')}<div class="foot"><button data-pass="${j}">글 듣기</button><button data-stop>멈추기</button>${hide ? '<button data-showp>글 보기</button>' : ''}</div></div>`).join('')}
<h3 class="sub">예문</h3>${s.ex.map(e => row({ fr: e[0], ko: e[1], q: e[1], pr: '' }, { nosay: /[가-힣[]/.test(e[0]) })).join('')}
<h3 class="sub">문제</h3>${s.q.map((q, j) => { const O = optsOf(q), r = A[j]; return `<div class="qa"><b class="fr">${j + 1}. ${esc(q[0])}</b><div class="opts">${O.map((x, m) => `<button class="fr ${r == null ? '' : x.ok ? 'right' : m == r ? 'wrong' : ''}" data-q="${j}" data-m="${m}" ${r == null ? '' : 'disabled'}>${esc(x.t)}</button>`).join('')}</div>${r == null ? '' : `<p class="fb" role="status" style="color:var(${O[r].ok ? '--ok' : '--no'})">${O[r].ok ? '맞았어요!' : '정답: ' + esc(O.find(x => x.ok).t)}</p>`}</div>` }).join('')}
${o ? `<div class="qa"><b>${s.q.length + 1}. ${esc(o.ko)}</b><p class="ko" style="margin:4px 0">낱말을 눌러 순서대로 놓으세요.</p><div class="tiles slot">${(U.put || []).map((w, j) => `<button class="fr" data-back="${j}">${esc(o.m[w])}</button>`).join('')}</div><div class="tiles">${o.m.map((w, j) => (U.put || []).includes(j) ? '' : `<button class="fr" data-put="${j}">${esc(w)}</button>`).join('')}</div>${(U.put || []).length == o.m.length ? (U.put.map(j => o.m[j]).join(' ') == o.w.join(' ') ? '<p class="fb" role="status" style="color:var(--ok)">맞았어요!</p>' : `<p class="fb" role="status" style="color:var(--no)">정답: ${esc(o.fr)}</p>`) : ''}</div>` : ''}
<h3 class="sub">써 보기</h3><p style="margin:0 0 8px">${esc(s.task || '예문 하나를 골라 낱말을 바꿔 내 문장으로 쓰세요.')}</p><textarea id="note" lang="fr" aria-label="써 보기" spellcheck="false">${esc(S.note[s.id] || '')}</textarea><p class="ko" id="cntw" style="margin:4px 0"></p>
<div class="foot">${pv ? `<a class="btn" href="#course-${pv.id}">이전</a>` : ''}${Object.keys(A).length ? '<button data-redo>문제 다시 풀기</button>' : ''}<button data-fin class="${S.sec[s.id] ? '' : 'go'}">${S.sec[s.id] ? '✓ 마쳤어요 (누르면 취소)' : '마쳤어요'}</button>${nx ? `<a class="btn ${S.sec[s.id] ? 'go' : ''}" href="#course-${nx.id}">다음: ${nx.id} ${esc(nx.t)}</a>` : ''}</div>` },
verbs() { const v = VERBS[U.verb], pc = pcOf(v), G = [['현재', 4], ['복합과거', 0], ['반과거', 5], ['단순미래', 6], ['조건법 현재', 7], ['접속법 현재', 8]];
  return `<div class="title"><div><h2>동사표</h2><p>자주 쓰는 동사 ${VERBS.length}개. 누르면 소리가 나요.</p></div><a class="btn" href="pdf/french-verbs.pdf" download="프랑스어 동사표.pdf">동사표 PDF 저장</a></div><div class="tools"><select id="verb" aria-label="동사 고르기">${VERBS.map((x, i) => `<option value="${i}" ${i == U.verb ? 'selected' : ''}>${x[0]} · ${x[1]}</option>`).join('')}</select><button data-hidev>${U.hidev ? '모두 보기' : '가리고 외우기'}</button></div><h3 class="sub"><span class="fr" lang="fr">${v[0]}</span> ${v[1]}</h3><p class="ko" style="margin:0">과거분사 ${v[2]} · 조동사 ${v[3] == 'e' ? 'être' : 'avoir'}</p><div class="vt">${G.map(([t, k]) => `<section><h3>${t}</h3>${[0, 1, 2, 3, 4, 5].map(p => { const f = k ? sub(p, v[k][p], k == 8) : pc[p]; return `<button class="fr" lang="fr" data-say="${esc(f)}" data-v="${esc(f)}">${U.hidev ? ['je', 'tu', 'il', 'nous', 'vous', 'ils'][p] + ' …' : esc(f)}</button>` }).join('')}</section>`).join('')}</div>` },
day() { const d = D(), st = steps(d); return `<div class="title"><div><h2>${d.d}일차 ${d.t}</h2><p>${d.goal}</p></div><a class="btn" ${dayPdf(d.d)}>${d.d}일차 PDF 저장</a></div><div class="steps">${st.map((t, i) => `<button data-step="${i}" aria-pressed="${i == U.step}">${t}</button>`).join('')}</div><div id="part">${B[st[U.step]](d)}</div>` },
book() { const i = BOOK.findIndex(b => b[0] == U.book), b = BOOK[i], p = BOOK[i - 1], n = BOOK[i + 1], d = /^d(\d+)$/.exec(b[0]), c = /^c(\d+)$/.exec(b[0]);
  const nav = `<div class="pn">${p ? `<a class="btn" href="#book-${p[0]}">이전</a>` : '<span></span>'}${n ? `<a class="btn" href="#book-${n[0]}">다음</a>` : ''}</div>`;
  return `<div class="title"><h2>${d ? d[1] + '일차 ' : c ? c[1] + '. ' : ''}${b[1]}</h2>${c ? `<a class="btn" href="pdf/course-${pad(c[1])}.pdf" download="프랑스어 ${c[1]}장.pdf">${c[1]}장 PDF 저장</a>` : b[0] == 'verbs' ? '<a class="btn" href="pdf/french-verbs.pdf" download="프랑스어 동사표.pdf">동사표 PDF 저장</a>' : d ? `<a class="btn" ${dayPdf(d[1])}>${d[1]}일차 PDF 저장</a>` : b[0] == 'alpha' ? '<a class="btn" href="pdf/french-alphabet.pdf" download="프랑스어 알파벳.pdf">알파벳 PDF 저장</a>' : b[0] == 'pocket' ? '<a class="btn" href="pdf/french-card.pdf" download="프랑스어 여행 가방용 한 장.pdf">이 한 장 PDF 저장</a>' : ''}</div>${nav}${b[2].map(id => { const s = ALLSHEET[id]; return `<div class="sheet" aria-label="${s.name}"><div>${s.html}</div></div>` }).join('')}${nav}` },
words() { const L = list(), name = U.words == 'all' ? '전체 단어' : U.words == 'star' ? '별표한 단어' : U.words == 'mine' ? '내가 추가한 단어' : U.words[0] == 'c' ? `${U.words.slice(1)}장 단어` : `여행 ${U.words}일차 단어`;
  const due = Object.keys(S.cards).filter(k => S.cards[k].due <= day0() && by(k)).length;
  const m = [['list', '목록'], ['quiz', '퀴즈'], ['card', `복습 카드 ${due}`]];
  const body = U.mode == 'card' ? cardHtml() : U.mode == 'quiz' ? (L.length < 1 ? '<p>먼저 단어를 담아 주세요.</p>' : (quiz?.scope == 'w' + U.words ? '' : make(mix(L).slice(0, 10), 'w' + U.words, 1), `<div id="part">${qhtml()}</div>`)) :
    `<div class="tools"><button data-hide="hk" aria-pressed="${U.hide == 'hk'}">뜻 가리기</button><button data-hide="hf" aria-pressed="${U.hide == 'hf'}">프랑스어 가리기</button><button data-allw>이어 듣기</button></div>${U.hide ? '<p class="ko" style="margin:0">가린 칸을 누르면 보여요.</p>' : ''}
${U.words == 'mine' ? `<form class="add" id="add"><input id="nf" placeholder="프랑스어" aria-label="프랑스어" lang="fr" autocapitalize="off" required><input id="np" placeholder="발음 (없어도 돼요)" aria-label="발음"><input id="nk" placeholder="뜻" aria-label="뜻" required><button class="go">단어 추가</button></form>` : ''}
<div class="${U.hide}">${L.slice(0, U.more).map(x => row(x, { star: 1, del: U.words == 'mine' })).join('') || `<p>${U.words == 'star' ? '단어 옆의 ★을 누르면 여기 모여요.' : '여행하다 만난 단어를 여기에 적어 두세요.'}</p>`}</div>${L.length > U.more ? `<div class="foot"><button data-more>100개 더 보기 (${L.length - U.more}개 남음)</button></div>` : ''}`;
  return `<div class="title"><div><h2>${name}</h2><p>${L.length}개 · le는 남성, la는 여성 단어예요</p></div>${U.words[0] == 'c' ? `<a class="btn" href="pdf/course-${pad(U.words.slice(1))}.pdf" download="프랑스어 ${U.words.slice(1)}장.pdf">${U.words.slice(1)}장 PDF 저장</a>` : '<a class="btn" href="pdf/french-vocabulary.pdf" download="프랑스어 단어장.pdf">단어장 PDF 저장</a>'}</div><div class="steps">${m.map(([k, t]) => `<button data-mode="${k}" aria-pressed="${U.mode == k}">${t}</button>`).join('')}</div>${body}` },
find() { return `<div class="title"><div><h2>표현 찾기</h2><p>우리말이나 프랑스어로 찾으세요. “크게”를 누르면 상대에게 화면을 보여 줄 수 있어요.</p></div><a class="btn" href="pdf/french-card.pdf" download="프랑스어 여행 가방용 한 장.pdf">여행용 한 장 PDF</a></div><input id="q" type="search" style="width:100%;margin-top:14px" placeholder="예: 화장실, 계산서, gare" aria-label="표현 찾기"><div id="hits"></div>` },
dalf() { const lv = [['A1', 60, 100, '발음, 현재형, 기본 어휘 (1~12장)'], ['A2', 160, 200, '과거와 미래, 일상 대화 (13~32장)'], ['B1', 360, 400, '의견 말하기, 쉬운 기사 (33~38장)'], ['B2', 560, 650, '논증하는 글, 뉴스와 토론. DELF B2를 중간 목표로 추천해요 (39~49장)'], ['C1', 810, 950, '자료 요약, 발표, 학술적인 글 (57~60장)']];
  return `<h2 style="font-size:32px">DALF C1까지</h2><p>C1 시험의 이름은 DALF예요. DELF는 A1부터 B2까지예요. 이 사이트의 과정은 A1부터 C1까지 이어지고, 아래는 단계마다 쌓이는 수업 시간이에요.</p>
<div class="lv">${lv.map(([k, a, b, t]) => `<div><b>${k}</b><i style="width:${b / 9.5}%"></i><span><strong>누적 ${a}~${b}시간</strong> · ${t}</span></div>`).join('')}</div>
<h3 style="font-size:24px">시험 구성</h3><div class="scroll"><table><thead><tr><th>영역</th><th>시간</th><th>하는 일</th></tr></thead><tbody><tr><td>듣기</td><td>40분</td><td>자료를 듣고 답하기 2문제</td></tr><tr><td>읽기</td><td>50분</td><td>글을 읽고 답하기 1문제</td></tr><tr><td>쓰기</td><td>2시간 30분</td><td>220~240단어 요약, 250단어 이상의 글</td></tr><tr><td>말하기</td><td>30분 (준비 1시간)</td><td>발표하고 질문에 답하기</td></tr></tbody></table></div>
<div class="foot"><a class="btn go" href="#course-60-1">60장 DALF C1 대비 열기</a></div><p>이 과정은 혼자 할 수 있는 공부를 담았어요. 실제 시험 길이의 듣기와 글, 말하기와 글의 첨삭은 공식 예시 문제와 선생님에게서 꼭 따로 얻으세요.</p><p>100점 가운데 50점 이상이면 합격이고, 영역마다 25점 중 5점은 넘겨야 해요. 접수 전에 아래 공식 안내를 다시 확인하세요.</p><p>출처: <a style="color:var(--link)" href="https://www.france-education-international.fr/article/dalf-c1">France Éducation international, DALF C1</a> · <a style="color:var(--link)" href="https://afleeds.org.uk/faq">Alliance Française Leeds, 단계별 수업 시간</a></p>` }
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
const list = () => U.words == 'all' ? WD : U.words == 'star' ? [...WD, ...mine()].filter(x => S.star[x.id]) : U.words == 'mine' ? mine() : U.words[0] == 'c' ? CH[U.words.slice(1)].words.map(w => WD.find(x => x.fr == w[0])) : WD.filter(x => x.d == U.words);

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
  else { const k = c.k == 'hear' ? 'q' : 'fr', P = x.w ? WD : PH; quiz.o = mix(uniq([x, ...mix(P.filter(y => y.d == x.d && y.id != x.id)), ...mix(P.filter(y => y.d != x.d)).slice(0, 40)].filter(y => y == x || y.id == x.id || (y.fr != x.fr && y.q != x.q)), k).slice(0, 4).map(y => y.id)) } }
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
const EX = Object.values(SEC).flatMap(s => s.ex.filter(e => !/[가-힣[]/.test(e[0])).map((e, i) => ({ id: 'e' + s.id + '-' + i, s, fr: e[0], ko: e[1], q: e[1], f: flat(e[0]) })));
const found = (raw, v) => { if (!raw) return ''; const s = Object.values(SEC).filter(x => x.t.toLowerCase().includes(raw.toLowerCase())).slice(0, 12), e = EX.filter(x => x.ko.includes(raw) || (v.length > 1 && x.f.includes(v))).slice(0, 40);
  return (s.length ? `<h3 style="font-size:23px;margin:28px 0 4px">배우는 곳</h3>${s.map(x => `<a class="btn" style="justify-content:flex-start;margin:4px 0;width:100%" href="#course-${x.id}">${x.id} ${esc(x.t)}</a>`).join('')}` : '') + (e.length ? `<h3 style="font-size:23px;margin:28px 0 4px">과정의 예문</h3>${e.map(x => row(x, { show: 1 })).join('')}` : '') };
function hits() { const raw = $('q').value.trim(), v = flat(raw), f = a => a.filter(x => !raw || x.ko.includes(raw) || (v && flat(x.fr).includes(v)) || (x.pr || '').includes(raw)), r = f(PH), w = raw ? f([...WD, ...mine()]) : [];
  $('hits').innerHTML = (r.length || w.length) ? STAGES.map((s, i) => { const a = r.filter(x => x.s == i); return a.length ? `<h3 style="font-size:23px;margin:28px 0 4px">${s.name}</h3>${a.map(x => row(x, { show: 1 })).join('')}` : '' }).join('') + found(raw, v) + (w.length ? `<h3 style="font-size:23px;margin:28px 0 4px">단어</h3>${w.slice(0, 40).map(x => row(x, { show: 1 })).join('')}` : '') : found(raw, v) || '<p>찾는 말이 없어요. 더 짧은 낱말로 찾아 보세요.</p>' }
const fit = () => document.querySelectorAll('.sheet').forEach(s => { const k = s.clientWidth / 794; s.style.height = 1123 * k + 'px'; s.firstChild.style.transform = `scale(${k})` });
function draw() { frame(); view.innerHTML = V[U.tab](); if (U.tab == 'find') hits(); if (U.tab == 'book') fit() }
new ResizeObserver(fit).observe(view);

const cnt = () => { const n = $('note'); if (n) { const k = (n.value.trim().match(/\S*[\wÀ-ÿœ]\S*/g) || []).length; $('cntw').textContent = k ? `${k}단어` : '' } };
const keep = () => { const y = scrollY; draw(); cnt(); scrollTo(0, y) };
/* 오늘 분량: 장 PDF에서 필요한 쪽만 뽑아 한 파일로 */
async function todayPdf(b) {
  const t = todo(), old = b.textContent; b.disabled = true; b.textContent = '만드는 중…';
  try {
    if (!window.PDFLib) await new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'pdf-lib.min.js'; s.onload = ok; s.onerror = no; document.head.append(s) });
    const out = await PDFLib.PDFDocument.create(), src = {};
    for (const n of new Set(t.map(s => s.ch))) src[n] = await PDFLib.PDFDocument.load(await fetch(`pdf/course-${pad(n)}.pdf`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer() }));
    const pick = async (n, f) => { const ix = CS.ch[n].map((x, i) => f(x) ? i : -1).filter(i => i >= 0); (await out.copyPages(src[n], ix)).forEach(p => out.addPage(p)) };
    for (const s of t) { if (s.id.endsWith('-1')) await pick(s.ch, x => x.id == `c${s.ch}-w`); await pick(s.ch, x => x.sec == s.id) }
    for (const n in src) await pick(n, x => x.ans);
    const u = URL.createObjectURL(new Blob([await out.save()], { type: 'application/pdf' })), a = document.createElement('a'); a.href = u; a.download = `프랑스어 오늘 분량 ${t.map(s => s.id).join(' ')}.pdf`; document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000);
  } catch { note('PDF를 만들지 못했어요. 인터넷 연결을 확인하거나, 장마다 있는 “PDF 저장”을 눌러 주세요.') }
  b.disabled = false; b.textContent = old;
}
let first = true;
function route() { const h = location.hash.slice(1), [t, ...r] = h.split('-'), a = r.join('-'); playId++; syn?.cancel();
  if (TABS.some(x => x[0] == t)) { U.tab = t;
    if (t == 'day' && DAYS[a - 1]) { if (U.day != a) { U.step = 0; quiz = null } U.day = +a }
    if (t == 'course' && (SEC[a] || CH[a])) { if (U.course != a) { U.put = []; U.show = 0 } U.course = a }
    if (t == 'book' && BOOK.some(b => b[0] == a)) U.book = a;
    if (t == 'words') { const w = WORDS[a] || CH[a.slice(1)] && a[0] == 'c' || ['all', 'star', 'mine'].includes(a) ? a : U.words; if (w != U.words) { U.words = w; U.more = 100; quiz = null; U.mode = 'list' } } }
  draw(); if (U.tab == 'course') cnt(); if (!first) { const y = $('tabs').offsetTop; if (scrollY > y || innerWidth <= 820) scrollTo(0, y); view.focus({ preventScroll: true }) } first = false }
addEventListener('hashchange', route);

document.addEventListener('input', e => { if (e.target.id == 'q') hits(); if (e.target.id == 'note') { S.note[U.course] = e.target.value; save(); cnt() } });
document.addEventListener('change', e => { if (e.target.id == 'verb') { U.verb = +e.target.value; draw(); $('verb').focus() } });
document.addEventListener('submit', e => { if (e.target.id != 'add') return; e.preventDefault(); const v = i => $(i).value.trim(); if (!v('nf') || !v('nk')) return; S.mine.unshift({ id: 'm' + Date.now(), fr: v('nf'), pr: v('np'), ko: v('nk') }); save(); draw(); $('nf').focus() });
document.addEventListener('keydown', e => { if (e.key == 'Enter' && /^dict/.test(e.target.id)) e.target.nextElementSibling.click() });
document.addEventListener('click', e => {
  const s = e.target.closest('[data-see]'); if (s && U.hide) return void s.parentNode.classList.toggle('see');
  if (e.target.closest('[data-due]')) U.mode = 'card';
  const b = e.target.closest('button'); if (!b) return; const t = b.dataset;
  if (b.id == 'pdfToday' || 'pdf' in t) return void todayPdf(b);
  if (t.ord) { S.ord = t.ord; save(); return frame() }
  if (t.pass) { playId++; const s = SEC[U.course].pass[t.pass]; return void chain(s.p.flatMap(p => p.match(/[^.!?…]+[.!?…]+[\s»]*|.+$/g) || [p]).map(x => x.replace(/^\s*—\s*/, '').trim()).filter(x => /[a-zà-ÿ]/i.test(x))) }
  if ('stop' in t) { playId++; syn?.cancel(); return }
  if ('showp' in t) { U.show = 1; return keep() }
  if (t.q) { const s = SEC[U.course], A = S.ans[s.id] = { ...S.ans[s.id], [t.q]: +t.m }; if (Object.keys(A).length == s.q.length) S.sec[s.id] = S.sec[s.id] || day0(); save(); return keep() }
  if (t.put) { U.put = [...(U.put || []), +t.put]; return keep() }
  if (t.back) { U.put.splice(+t.back, 1); return keep() }
  if ('redo' in t) { delete S.ans[U.course]; U.put = []; save(); return keep() }
  if ('fin' in t) { if (S.sec[U.course]) delete S.sec[U.course]; else S.sec[U.course] = day0(); save(); return keep() }
  if ('hidev' in t) { U.hidev = !U.hidev; return draw() }
  if (t.v && U.hidev) b.textContent = t.v;
  if ('more' in t) { U.more += 100; return keep() }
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
