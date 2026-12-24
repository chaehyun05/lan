// 모든 언어 페이지 위에 붙는 공용 탭.
// 쓰는 법: 각 언어 index.html의 <body> 바로 뒤에 한 줄
//   <script src="../tabs.js" data-lang="fr"></script>
// 폴더에 index.html이 생기면 "준비 중" 표시는 저절로 사라집니다.
(() => {
  const LANGS = [
    { id: 'fr', name: '프랑스어', color: '#0b62b8' },
    { id: 'ja', name: '일본어', color: '#c93f26' },
    { id: 'zh', name: '중국어', color: '#b3202c' },
    { id: 'es', name: '스페인어', color: '#a85a00' },
    { id: 'basic', name: '기초 상식', color: '#2f6b4f' }
  ];
  const me = document.currentScript, base = new URL('.', me.src).href, now = me.dataset.lang || '';
  const css = document.createElement('style');
  css.textContent = `
.lt{display:flex;gap:4px;overflow-x:auto;background:#14243a;padding:8px max(12px,env(safe-area-inset-left)) 0;font:700 16px/1.2 'Gothic A1','Apple SD Gothic Neo','Noto Sans KR',sans-serif}
.lt a{flex:none;display:flex;align-items:center;gap:6px;min-height:44px;padding:0 16px;border-radius:10px 10px 0 0;color:#fff;text-decoration:none;white-space:nowrap}
.lt a:hover{background:#ffffff22}.lt a:focus-visible{outline:3px solid #ffb800;outline-offset:-3px}
.lt a[aria-current]{background:var(--lt)}
.lt small{font-size:13px;font-weight:400;opacity:.85}
@media(max-width:480px){.lt a{padding:0 11px;font-size:15px}}
@media print{.lt{display:none!important}}`;
  document.head.append(css);
  const nav = document.createElement('nav');
  nav.className = 'lt';
  nav.setAttribute('aria-label', '과목 고르기');
  const add = (href, text, color, on) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = text; a.style.setProperty('--lt', color);
    if (on) a.setAttribute('aria-current', 'page');
    nav.append(a); return a;
  };
  add(base + 'index.html', '처음', '#3a4d68', !now);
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
  const cur = nav.querySelector('[aria-current]');
  if (cur && cur.offsetLeft + cur.offsetWidth > nav.clientWidth) nav.scrollLeft = cur.offsetLeft - 60;
  window.LAN_LANGS = LANGS;
})();
