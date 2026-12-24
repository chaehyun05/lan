"""각 과목의 차례와 PDF 쪽 번호를 모아 ../today-data.js 를 만듭니다.
과목의 장이나 PDF를 바꾼 뒤에 돌리세요:  python3 tools/build_today.py"""
import http.server, json, os, pathlib, re, threading
from playwright.sync_api import sync_playwright
from pypdf import PdfReader
R = pathlib.Path(__file__).resolve().parent.parent
JS = {
 'fr': """()=>{const P=parseCourse(RAW,OUTLINE),CH={};for(const p of P)for(const c of p.ch)CH[c.n]=c;const CS=buildCourse(P);return PATH.slice(0,-1).flatMap(([,,c])=>c.flatMap(n=>CH[n].sec)).map(s=>{const pg=CS.ch[s.ch],ix=f=>pg.map((x,i)=>f(x)?i:-1).filter(i=>i>=0);return[s.id,s.id+' '+s.t,`fr/pdf/course-${String(s.ch).padStart(2,'0')}.pdf`,[...(s.id.endsWith('-1')?ix(x=>x.id==`c${s.ch}-w`):[]),...ix(x=>x.sec==s.id)],ix(x=>x.ans)]})}""",
 'ja': """async()=>{const g=await(await fetch('pdf/pages.json')).json(),C=Object.fromEntries(BOOK.map(c=>[c.n,c])),r=(a,n)=>[...Array(n).keys()].map(i=>a+i);return ROUTE.map(n=>[n,(n>97?'더하기 '+(n-97):'CH'+String(n).padStart(2,'0'))+' '+C[n].t,`ja/pdf/ch-${String(n).padStart(3,'0')}.pdf`,r(0,g[n][0]),r(g[n][0],g[n][1])])}""",
 'zh': """()=>{const C=COURSE.C;return[...C.filter(c=>c.pt!==7),...C.filter(c=>c.pt===7)].map(c=>{const n=CPAGES[c.id];return[c.id,(c.n?'CH '+String(c.n).padStart(2,'0'):'보충 '+c.id.slice(1))+' '+c.t,`zh/pdf/ch/${c.id}.pdf`,[...Array(n-1).keys()],[n-1]]})}""",
 'es': """()=>COURSE.path('rec').map(s=>{const m=CPAGES[s.c.no],[a,n]=m[s.id];return[s.id,s.id+' '+s.t,`es/pdf/ch-${String(s.c.no).padStart(2,'0')}.pdf`,[...Array(n).keys()].map(i=>a+i),[].concat(m.ans[s.id])]})""",
}
NAME = {'fr': ('프랑스어', '#9ccbff', 2, '과'), 'ja': ('일본어', '#ffb1c6', 1, '장'), 'zh': ('중국어', '#ffd02e', 1, '장'), 'es': ('스페인어', '#ffb066', 1, '과')}


def main():
    class Q(http.server.SimpleHTTPRequestHandler):
        def __init__(s, *a): super().__init__(*a, directory=str(R))
        def log_message(s, *a): pass
    sv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), Q); threading.Thread(target=sv.serve_forever, daemon=True).start()
    U, out = f'http://127.0.0.1:{sv.server_port}/', {}
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME')); g = b.new_page()
        for k in ('fr', 'ja', 'zh', 'es'):
            g.goto(U + k + '/index.html', wait_until='domcontentloaded'); n, c, per, u = NAME[k]
            out[k] = dict(name=n, group='외국어', color=c, per=per, unit=u, href=k + '/index.html', u=g.evaluate(JS[k]))
            if k == 'es': o = [x[0] for x in out[k]['u']]; out[k]['toc'] = [o.index(i) for i in g.evaluate('()=>COURSE.path("toc").map(s=>s.id)')]
        for k in ('info', 'fund', 'com', 'han'):
            E = json.loads(re.search(r'EXAM=(.*);\s*$', (R / k / 'data.js').read_text(), re.S)[1])
            out[k] = dict(name=E['name'], group='자격증', color=E['color'], per=E['per'], unit='단원', href=k + '/index.html',
                          u=[[u['n'], f"{u['n']}. {u['t']}", f"{k}/pdf/{u['n']:03d}.pdf", [0], 'card'] for q in E['parts'] for u in q['u']])
        g.goto(U + 'basic/index.html', wait_until='domcontentloaded')
        for bk in g.evaluate('()=>BOOKS'):
            g.goto(U + f"basic/{bk['id']}/index.html", wait_until='domcontentloaded')
            d = g.evaluate("()=>BOOK.days.map(d=>[d.d,`${d.d}일차 ${d.t}${d.k=='learn'&&d.u.length>1?' 외':''}`])")
            out[bk['id']] = dict(name=bk['name'], group='기초 상식', color='#a9dc9b', per=1, unit='일', href=f"basic/{bk['id']}/index.html", u=[[*x, f"basic/{bk['id']}/pdf/day-{x[0]:03d}.pdf"] for x in d])
        b.close()
    bad, cnt = [], {}
    for k, s in out.items():
        for u in s['u']:
            u[1] = re.sub(r'<rt>.*?</rt>|<.+?>', '', u[1]).replace('&amp;', '&'); f = u[2]
            if f not in cnt: cnt[f] = len(PdfReader(R / f).pages) if (R / f).exists() else -1
            ix = (u[3] if len(u) > 3 else [0]) + (u[4] if len(u) > 4 and u[4] != 'card' else [1] if len(u) > 4 else [])
            if cnt[f] < 1 or max(ix) >= cnt[f] or not ix: bad.append((k, u, cnt[f]))
    (R / 'today-data.js').write_text('// tools/build_today.py 가 만든 파일입니다. 단원: [번호, 제목, PDF, 문제 쪽, 정답 쪽]\nconst TODAY_DATA=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print({k: len(s['u']) for k, s in out.items()}, '문제:', bad[:8], len(bad))


if __name__ == '__main__': main()
