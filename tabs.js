// 모든 페이지 위에 붙는 공용 탭과 공통 모양(theme.css).
// 쓰는 법: 각 과목 index.html의 <body> 바로 뒤에 한 줄
//   <script src="../tabs.js" data-lang="fr"></script>
// 폴더에 index.html이 생기면 "준비 중" 표시는 저절로 사라집니다.
(() => {
  const LANGS = [
    { id: 'fr', name: '프랑스어', color: '#9ccbff' },
    { id: 'ja', name: '일본어', color: '#ffb1c6' },
    { id: 'zh', name: '중국어', color: '#ffd02e' },
    { id: 'es', name: '스페인어', color: '#ffb066' },
    { id: 'info', name: '정처기', color: '#7fdccf' },
    { id: 'fund', name: '투운사', color: '#cbb8ff' },
    { id: 'com', name: '컴활', color: '#ffa394' },
    { id: 'han', name: '한능검', color: '#e8c48d' },
    { id: 'code', name: '코테', color: '#c6e94b' },
    { id: 'basic', name: '기초 상식', color: '#a9dc9b' }
  ];
  const me = document.currentScript, base = new URL('.', me.src).href, now = me.dataset.lang || '', L = LANGS.find(l => l.id === now);
  const root = document.documentElement;
  root.dataset.sec = now || 'home';
  root.style.setProperty('--s', L ? L.color : '#ffd02e');
  document.write(`<link rel="stylesheet" href="${base}theme.css">`);
  const nav = document.createElement('nav');
  nav.className = 'lt';
  nav.setAttribute('aria-label', '과목 고르기');
  const add = (href, text, color, on) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text; a.style.setProperty('--lt', color);
    if (on) a.setAttribute('aria-current', 'page');
    nav.append(a); return a;
  };
  add(base + 'index.html', '하루 한 장', '#fff', !now).className = 'home';
  for (const l of LANGS) {
    const url = base + l.id + '/index.html', a = add(url, l.name, l.color, l.id === now);
    if (l.id !== now && location.protocol.startsWith('http'))
      fetch(url, { method: 'HEAD' }).then(r => {
        if (r.status !== 404) return;
        const s = document.createElement('small'); s.textContent = '준비 중';
        a.append(s); a.href = base + 'index.html#' + l.id;
      }).catch(() => {});
  }
  me.after(nav);
  const cur = nav.querySelector('[aria-current]'), show = () => { if (cur && cur.offsetLeft + cur.offsetWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 60 };
  show(); addEventListener('load', show);
  window.LAN_LANGS = LANGS;
})();
