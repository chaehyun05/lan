// course/partN.js의 본문을 COURSE로 읽어 들입니다. 형식은 fr/README.md에 있습니다.
function parseCourse(raw, outline) {
  const ch = {}; let C, S, P;
  for (const l of raw.join('\n').split('\n')) {
    if (!l.trim()) continue; const k = l[0], t = l.slice(1).trim();
    if (l.startsWith('~~')) { P.p.push(l.slice(2).trim()); continue }
    if (k == '@') { C = ch[t] = { n: +t, words: [], sec: [] }; S = null }
    else if (k == '+') C.words.push(t.split('|').map(x => x.trim()));
    else if (k == '#') { S = { id: t, text: [], ex: [], q: [], tb: [], pass: [], task: '' }; C.sec.push(S) }
    else if (k == '-') S.ex.push(t.split('|').map(x => x.trim()));
    else if (k == '?') S.q.push(t.split('|').map(x => x.trim()));
    else if (k == '=') S.tb.push(t.split('|').map(x => x.trim()));
    else if (k == '~') S.pass.push(P = { t, p: [] });
    else if (k == '!') S.task = t;
    else S.text.push(l.trim());
  }
  return outline.map(p => ({ ...p, ch: p.ch.map(c => { const x = ch[c.n]; x.t = c.t; x.part = p.n; x.lv = p.lv; x.sec.forEach((s, i) => { s.t = c.s[i]; s.ch = c.n }); return x }) }));
}
