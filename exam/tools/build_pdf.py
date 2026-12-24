"""data.js 로 단원별 PDF(1쪽 학습지, 2쪽 정답 카드), 모의시험, 전체 PDF를 만듭니다.
    pip install playwright pypdf && playwright install chromium
    python3 exam/tools/build_data.py && python3 exam/tools/build_pdf.py [info|fund|com|han]
글꼴: FONTS 에 npm @fontsource 폴더(jua, ibm-plex-sans-kr)를 적으면 인터넷 없이 만듭니다."""
import io, json, os, pathlib, sys, time
from concurrent.futures import ThreadPoolExecutor
from playwright.sync_api import sync_playwright
from pypdf import PdfReader, PdfWriter
R = pathlib.Path(__file__).resolve().parent.parent.parent
F = os.environ.get('FONTS')


def fonts():
    if not F: return '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+KR:wght@400;600&family=Jua&display=swap">'
    s = ''
    for n, d, w in (('Jua', 'jua', 400), ('IBM Plex Sans KR', 'ibm-plex-sans-kr', 400), ('IBM Plex Sans KR', 'ibm-plex-sans-kr', 600)):
        for sub, r in (('latin', 'U+0-2FF,U+2000-206F,U+20A9'), ('korean', 'U+3000-303F,U+1100-11FF,U+3130-318F,U+AC00-D7AF')):
            s += f"@font-face{{font-family:'{n}';font-weight:{w};src:url({(pathlib.Path(F)/d/'files'/f'{d}-{sub}-{w}-normal.woff2').resolve().as_uri()});unicode-range:{r}}}"
    return f'<style>{s}</style>'


BASE = '*{-webkit-print-color-adjust:exact}body{margin:0;background:#fff}.sh{break-after:page}'
COVER = """.cv{height:1123px;width:794px;box-sizing:border-box;break-after:page;padding:90px 70px;background:var(--s);color:#1d1a16;display:flex;flex-direction:column;justify-content:space-between;font-family:Jua}.cv h1{font-weight:400;font-size:92px;line-height:1.08;margin:0}.cv p{font-size:26px;margin:20px 0 0}.cv ol{list-style:none;margin:0;padding:0;font-size:23px}.cv li{background:#fff;border:2.5px solid #1d1a16;border-radius:16px;padding:12px 20px;margin-top:10px;display:flex;justify-content:space-between}
.toc{width:794px;box-sizing:border-box;padding:46px 40px;break-after:page;font:13px/1.55 "IBM Plex Sans KR"}.toc h2{font:400 34px Jua;margin:0 0 12px}.toc>div{columns:2;column-gap:30px}.toc h3{font:400 17px Jua;margin:10px 0 3px;break-after:avoid;background:var(--s);border-radius:8px;padding:3px 10px}.toc a{display:flex;gap:8px;color:inherit;text-decoration:none;break-inside:avoid}.toc a b{width:26px;text-align:right;font-weight:400;color:#c8241b}
.flow{width:794px;box-sizing:border-box}@page fl{size:794px 1123px;margin:40px 0}.flow{page:fl;break-before:page;padding:0 40px}.flow>h2{font:400 32px Jua;margin:0 0 14px;break-after:avoid}.two{columns:2;column-gap:18px}"""


def run(k):
    out = R / k / 'pdf'; out.mkdir(exist_ok=True); [f.unlink() for f in out.glob('*.pdf')]
    head = lambda css: f'<!doctype html><html lang="ko"><head><meta charset="utf-8">{fonts()}<style>{(R/"exam/sheet.css").read_text()}{BASE}{css}</style></head><body></body></html>'
    tmp = R / 'exam/tools' / f'_{k}{os.getpid()}.html'; tmp.write_text(head(COVER)); small = []
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path=os.environ.get('CHROME')); g = b.new_page(viewport=dict(width=794, height=1123)); g.goto(tmp.as_uri())
        for f in (f'{k}/data.js', 'exam/sheet.js', 'exam/fit.js'): g.add_script_tag(content=(R / f).read_text())
        A4 = dict(width='794px', height='1123px', print_background=True)
        n = g.evaluate('()=>EXAM.parts.flatMap(p=>p.u).length'); ready = 'document.fonts.ready.then(()=>1)'
        name = g.evaluate('EXAM.name')
        def put(f, parts, title):
            w = PdfWriter()
            for x in parts: [w.add_page(q) for q in PdfReader(io.BytesIO(x)).pages]
            w.add_metadata({'/Title': title}); w.compress_identical_objects(); w.write(out / f)
        for i in range(n):
            g.evaluate('i=>{const u=EXAM.parts.flatMap(p=>p.u)[i];document.body.innerHTML=EX.unit(EXAM,u)}', i); g.evaluate(ready)
            z = g.evaluate("()=>EXFIT(document.querySelector('.fit'))"); z < .86 and small.append((i + 1, round(z, 2)))
            a = g.pdf(**A4)
            g.evaluate('i=>{const u=EXAM.parts.flatMap(p=>p.u)[i];document.body.innerHTML=EX.card(EXAM,u)}', i); g.evaluate(ready)
            h = g.evaluate("()=>Math.ceil(document.querySelector('.ac').getBoundingClientRect().height)+1")
            c = g.pdf(width='348px', height=f'{h}px', print_background=True)
            put(f'{i+1:03d}.pdf', [a, c], f'{name} {i+1}단원')
        g.add_style_tag(content='@page{size:794px 1123px;margin:0}')
        prep = "()=>document.querySelectorAll('.fit').forEach(f=>EXFIT(f))"
        for i in range(g.evaluate('EXAM.mocks.length')):
            g.evaluate('i=>{const m=EXAM.mocks[i];document.body.innerHTML=`<div class="flow">${EX.mock(EXAM,m)}</div><div class="flow">${EX.mockAns(EXAM,m)}</div>`}', i); g.evaluate(ready)
            put(f'mock-{i+1}.pdf', [g.pdf(**A4, prefer_css_page_size=True)], f'{name} 모의시험 {i+1}')
        if g.evaluate('!!EXAM.sum'):
            g.evaluate('()=>{document.body.innerHTML=`<div class="flow sh sum" style="--s:${EXAM.color};height:auto;display:block;overflow:visible"><h2>${EXAM.sumT||`공식과 숫자`}</h2>${EXAM.sum}</div>`}'); g.evaluate(ready)
            put('sum.pdf', [g.pdf(**A4, prefer_css_page_size=True)], f'{name} 요약')
        g.evaluate("""()=>{const E=EXAM,S=`style="--s:${E.color}"`;document.body.innerHTML=`<section class="cv" ${S}><div><h1>${E.name}<br>한 장씩</h1><p>${E.full} 학습지</p></div><ol>${E.parts.map(p=>`<li><span>${p.t}</span><span>${p.u.length}단원</span></li>`).join('')}${E.mocks.length?`<li><span>모의시험</span><span>${E.mocks.length}회</span></li>`:''}</ol></section>
<section class="toc" ${S}><h2>차례</h2><div>${E.parts.map(p=>`<h3>${p.t}</h3>${p.u.map(u=>`<a href="#n${u.n}"><b>${u.n}</b><span>${u.t}</span></a>`).join('')}`).join('')}</div></section>
${E.parts.map(p=>p.u.map(u=>EX.unit(E,u).replace('<section','<section id="n'+u.n+'"')).join('')).join('')}
${E.sum?`<div class="flow sh sum" style="--s:${E.color};height:auto;display:block;overflow:visible"><h2>${EXAM.sumT||`공식과 숫자`}</h2>${E.sum}</div>`:''}
${E.mocks.map(m=>`<div class="flow">${EX.mock(E,m)}</div>`).join('')}
<div class="flow"><h2>정답과 풀이</h2><div class="two">${E.parts.flatMap(p=>p.u).map(u=>EX.card(E,u)).join('')}</div></div>${E.mocks.map(m=>`<div class="flow">${EX.mockAns(E,m)}</div>`).join('')}`}""")
        g.evaluate(ready); g.evaluate(prep)
        (out / 'all.pdf').write_bytes(g.pdf(**A4, prefer_css_page_size=True, outline=True, tagged=True)); b.close()
    tmp.unlink(); r = PdfReader(out / 'all.pdf')
    print(k, n, '단원, 두 쪽이 아닌 것:', [f.name for f in sorted(out.glob('[0-9]*.pdf')) if len(PdfReader(f).pages) != 2], '전체', len(r.pages), '쪽, 작은 글씨:', small, sum(f.stat().st_size for f in out.glob('*')) // 1024, 'KB')


if __name__ == '__main__':
    for k in sys.argv[1:] or ('info', 'fund', 'com', 'han'): t = time.time(); run(k); print(round(time.time() - t), '초')
