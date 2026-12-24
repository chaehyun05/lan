"""원고(info/, fund/)를 읽어 각 과목 폴더의 data.js 를 만듭니다."""
import html, json, pathlib, random, re
H = pathlib.Path(__file__).resolve().parent
ROOT = H.parent.parent


def inline(t):
    t = html.escape(t, quote=False)
    t = re.sub(r'`(.+?)`', lambda m: '<code>' + m.group(1).replace('*', '&#42;') + '</code>', t)
    t = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', t)
    return re.sub(r'\^(\S+?)\^', r'<sup>\1</sup>', t)


def table(rows):
    w = ' class="k4"' if len(rows[0]) == 4 else ''
    return f'<table{w}><tr>' + ''.join(f'<th>{inline(c)}</th>' for c in rows[0]) + '</tr>' + ''.join('<tr>' + ''.join(f'<td>{inline(c)}</td>' for c in r) + '</tr>' for r in rows[1:]) + '</table>'


def natural(o):  # 숫자처럼 순서가 있는 보기는 섞지 않음
    if all(re.fullmatch(r'[A-Z]', x) for x in o): return True
    n = [re.fullmatch(r'약? ?[−-]?([\d.,]+)(?:/(\d+))?\D{0,4}', x) for x in o]
    return all(n)


def balance(qs, seed):
    r = random.Random(seed); t = [i % 4 for i in range(len(qs))]; r.shuffle(t)
    for q, k in zip(qs, t):
        if q.pop('keep', 0) or len(q['o']) != 4 or natural(q['o']): continue
        ok = q['o'][q['a']]; rest = [x for i, x in enumerate(q['o']) if i != q['a']]; r.shuffle(rest)
        rest.insert(k, ok); q['o'], q['a'] = rest, k


def parse(path):
    """줄 첫 글자: @ 단원, - 설명, T/TH 표, ~ 코드, ! 암기, _ 빈칸, O X, = 연결, ? 객관식"""
    U, u, code, ul, tb = [], None, [], [], []
    def flush(c=True):
        nonlocal code, ul, tb
        if ul: u['c'] += '<ul>' + ''.join(f'<li>{inline(x)}</li>' for x in ul) + '</ul>'; ul = []
        if tb: u['c'] += table(tb); tb = []
        if c and code: u['c'] += '<pre>' + html.escape('\n'.join(code)) + '</pre>'; code = []
    for raw in path.read_text().split('\n'):
        if raw.startswith('~'):
            if not code and u: flush(False)
            code.append(raw[2:] if raw.startswith('~ ') else raw[1:]); continue
        if not raw.strip(): continue
        k, _, s = raw.partition(' ')
        if k == '@':
            if u: flush()
            p = [x.strip() for x in s.split('|')]
            u = dict(t=p[0], s=int(p[1]), w=int(len(p) > 2), c='', m=[], b=[], ox=[], mt=[], q=[]); U.append(u); continue
        if k == '?':
            body, _, ex = s.partition(' >> '); p = [x.strip() for x in body.split(' | ')]
            q = dict(q=inline(p[0]), o=[inline(x) for x in p[1:-1]], a=int(p[-1]) - 1, x=inline(ex.strip()))
            if code: q['q'] += '<pre>' + html.escape('\n'.join(code)) + '</pre>'; code = []
            flush(); u['q'].append(q); continue
        if code: flush()
        if k == '-':
            if tb: flush()
            ul.append(s); continue
        if k in ('T', 'TH'):
            if ul or k == 'TH': flush()
            tb.append([c.strip() for c in s.split(' ; ')]); continue
        flush()
        if k == '!': u['m'].append(inline(s))
        elif k == '_': u['b'].append(inline(s))
        elif k in 'OX': a, _, x = s.partition(' >> '); u['ox'].append([inline(a.strip()), k, inline(x.strip())])
        elif k == '=': a, _, x = s.partition(' :: '); u['mt'].append([inline(a.strip()), inline(x.strip())])
        else: raise ValueError(f'{path.name}: {raw[:60]}')
    flush(); return U


def qs(L): return [dict(q=q.replace("<pre class='code'>", '<pre>').replace('<pre class="code">', '<pre>'), o=[html.escape(x, quote=False) if '<' in x and '</' not in x else x for x in o], a=a - 1, x=e) for q, o, a, e in L]


def write(e):
    n = 0
    for i, p in enumerate(e['parts']):
        for u in p['u']: n += 1; u['n'] = n
        balance([q for u in p['u'] for q in u['q']], 2027 + i)
        r = random.Random(i)
        for u in p['u']:
            k = list(range(len(u['mt'])))
            while len(k) > 1 and any(a == b for a, b in enumerate(k)): r.shuffle(k)
            u['mo'] = k
    for i, m in enumerate(e['mocks']): balance(m['q'], 77 + i)
    out = ROOT / e['id'] / 'data.js'; out.parent.mkdir(exist_ok=True)
    out.write_text('// exam/tools/build_data.py 가 만든 파일입니다. 원고는 exam/tools/ 에 있습니다.\nconst EXAM=' + json.dumps(e, ensure_ascii=False, separators=(',', ':')) + ';\n')
    print(e['id'], n, '단원', [len(m['q']) for m in e['mocks']], out.stat().st_size)


def com():
    import sys; sys.path.insert(0, str(H)); import com_parts as C
    P, M, S = C.parts()
    write(dict(id='com', name='컴활', full='컴퓨터활용능력 1급', color='#ffa394', per=4, parts=P, mocks=M, sum=S, sumT='암기노트', ph='캐시, VLOOKUP, 기본키',
      about='쉬운 설명을 먼저 읽고 바로 확인하는 필기·실기 학습지',
      guide='<p>필기는 3과목 60문항을 60분 동안 풀어요. 과목마다 8문항 이상, 모두 합쳐 36문항 이상 맞히면 합격이에요.</p><p>실기는 엑셀과 액세스를 45분씩 봐요. 두 과목 모두 70점을 넘어야 해요.</p><p>2027년 새 출제기준(Windows 11, Office 2021, 인공지능 추가)에 맞췄어요. 시험 날짜와 접수는 <a href="https://license.korcham.net" target="_blank" rel="noopener">대한상공회의소 자격평가사업단</a>에서 확인하세요.</p>',
      files=[['엑셀 문제 파일', 'excel-practice.xlsx', '컴활1급 실기 엑셀 문제.xlsx'], ['엑셀 정답 파일', 'excel-answer.xlsx', '컴활1급 실기 엑셀 정답.xlsx'], ['피벗 원본', 'pivot.csv', '피벗원본.csv'], ['액세스 데이터', 'access-data.xlsx', '컴활1급 실기 액세스 데이터.xlsx'], ['실기 문제집 PDF', 'practical-book.pdf', '컴활1급 실기 문제집.pdf']]))


def han():
    MN = {p['n']: p for p in json.loads((H / 'han/mnemonic.json').read_text())}; P = {}
    cl = lambda t: re.sub(r'^"(.*)"$', r'\1', t.strip())
    for f in ('u1', 'u2'):
        for blk in re.split(r'\n(?=@ )', (H / f'han/{f}.txt').read_text().strip()):
            head, _, body = blk.partition('\n'); t, s, ref = [x.strip() for x in head[2:].split('|')]; a, ids = ref.split(':'); R = MN[int(a)]['rows']; I = []
            for x in ids.split(','): lo, _, hi = x.partition('-'); I += range(int(lo), int(hi or lo) + 1)
            tmp = H / f'_{f}.txt'; tmp.write_text(f'@ {t} | {s}\n{body}\n'); u = parse(tmp)[0]; tmp.unlink()
            u['c'] = '<table class="mn"><tr><th>무엇</th><th>핵심</th><th>이렇게 외워요</th></tr>' + ''.join(f"<tr><td><b>{inline(R[i]['k'])}</b></td><td>{inline(R[i]['f'])}</td><td>{inline(cl(R[i]['mn'])).replace('<b>', '<strong>').replace('</b>', '</strong>')}</td></tr>" for i in I) + '</table>'
            P.setdefault(int(a), []).append(u)
    Y = json.loads((H / 'han/yesang.json').read_text())
    br = lambda t: inline(t).replace('\n', '<br>')
    mock = dict(t='예상문제 46', min=74, cut=[0], sec=[['한국사 전 시대', len(Y)]], q=[dict(q=br(y['q']) + (f'<div class="src">{br(y["src"])}</div>' if y.get('src') else ''), o=[inline(c) for c in y['ch']], a=y['ans'] - 1, x=inline(y['exp']['a'])) for y in Y])
    write(dict(id='han', name='한능검', full='한국사능력검정시험 심화', color='#e8c48d', per=2, parts=[dict(t=MN[k]['title'], u=P[k]) for k in sorted(P)], mocks=[mock], sum='', ph='광개토대왕, 대동법, 신간회',
      about='핵심과 외우는 말을 함께 읽고 바로 푸는 심화 학습지',
      guide='<p>심화는 50문항을 80분 동안 풀어요. 80점 이상이면 1급, 70점 이상이면 2급, 60점 이상이면 3급이에요.</p><p>시험 날짜와 접수는 <a href="https://www.historyexam.go.kr" target="_blank" rel="noopener">한국사능력검정시험 누리집</a>에서 확인하세요.</p>',
      links=[['기출 1,500문항 풀러 가기', 'https://chaehyun05.github.io/history/']]))


def info():
    g = {}
    for f in ('q1', 'q2', 'q3', 'q4', 'm'): exec((H / f'info/{f}.py').read_text(), g)
    N = ['소프트웨어 개발', '데이터베이스 구축', '프로그래밍 언어 활용', '정보시스템 구축관리']
    parts = [dict(t=f'{i+1}과목 {N[i]}', u=parse(H / f'info/s{i+1}.txt')) for i in range(4)] + [dict(t='시험 대비 마무리', u=parse(H / 'info/s5.txt'))]
    mocks = [dict(t=f'{i+1}과목 모의시험', min=30, cut=[8], sec=[[N[i], 20]], q=qs(g[f'Q{i+1}'])[:20]) for i in range(4)]
    mocks.append(dict(t='전 과목 통합 모의시험', min=120, cut=[8] * 4, sec=[[f'{i+1}과목 {N[i]}', 20] for i in range(4)], q=sum((qs(g[f'M{i+1}']) for i in range(4)), [])))
    write(dict(id='info', name='정처기', full='정보처리기사 필기', color='#7fdccf', per=4, parts=parts, mocks=mocks, sum='',
      about='2027년부터 바뀌는 4과목 출제기준에 맞춘 필기 학습지',
      guide='<p>4과목 80문항을 2시간 동안 풀어요. 과목마다 8문항 이상, 모두 합쳐 48문항 이상 맞히면 합격이에요.</p><p>2027년 1회 필기 원서접수는 1월 18일부터 21일까지, 시험은 2월 12일부터 3월 2일까지로 알려져 있어요. 접수하기 전에 <a href="https://www.q-net.or.kr" target="_blank" rel="noopener">큐넷</a> 공고로 다시 확인하세요.</p>'))


def fund():
    g = {}
    for i in (1, 2, 3): exec((H / f'fund/p{i}.py').read_text(), g)
    P = []
    for i, t in enumerate(['금융상품 및 세제', '투자운용 및 전략 II · 투자분석', '직무윤리·법규 · 투자운용 및 전략 I']):
        U = []
        for title, core, bl, ox, mc in g[f'P{i+1}']:
            U.append(dict(t=title, s=0, w=0, c='<ul>' + ''.join(f'<li>{x}</li>' for x in core) + '</ul>', m=[], mt=[],
                          b=[re.sub(r'_{3,}', f'[[{a}]]', q, count=1) for q, a in bl], ox=[[q, a, x] for q, a, x in ox],
                          q=[dict(q=q, o=o, a=a - 1, x=x) for q, o, a, x in mc]))
            assert all('[[' in b for b in U[-1]['b']), title
        P.append(dict(t=f'{i+1}과목 {t}', u=U))
    M = [l.split('|') for l in (H / 'fund/mock.txt').read_text().split('\n') if l and l[0] != '#']
    mock = dict(t='실전 모의고사', min=120, cut=[8, 12, 20], sec=[['1과목 금융상품 및 세제', 20], ['2과목 투자운용 및 전략 II · 투자분석', 30], ['3과목 직무윤리·법규 · 투자운용 및 전략 I', 50]],
                q=[dict(q=p[0], o=p[1:5], a=int(p[5]) - 1, x=p[6]) for p in M])
    write(dict(id='fund', name='투운사', full='투자자산운용사', color='#cbb8ff', per=2, parts=P, mocks=[mock], sum=(H / 'fund/sum.html').read_text(),
      about='핵심 개념, 빈칸, O·X, 실전 문제로 하루 두 장씩',
      guide='<p>3과목 100문항을 120분 동안 풀어요. 평균 60점 이상이면 합격인데, 한 과목이라도 40% 아래면 떨어져요(1과목 8개, 2과목 12개, 3과목 20개).</p><p>세법과 법규 숫자는 자주 바뀌어요. 시험 전에 최신 기본서로 다시 확인하세요.</p>'))


if __name__ == '__main__': info(); fund(); com(); han()
