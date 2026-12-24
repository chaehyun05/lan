"""컴활 원고(com/)를 자격증 학습지 형식으로 바꿉니다.
a~f.txt 확인할 내용과 문제, g1~g3.txt 쉬운 설명, q·x·m·n·o 객관식, res.json 실습 답(com/calc.py)"""
import html, json, pathlib, re
H = pathlib.Path(__file__).resolve().parent / 'com'
rd = lambda f: (H / f).read_text().split('\n')


def md(t):  # `코드`, **굵게**, [[핵심]] 을 화면용으로
    C = []
    def keep(x): C.append(x); return f'\x01{len(C)-1}\x01'
    def mark(m):
        a, tail = m[1], ''
        while a.count(']') > a.count('['): a = a[:-1]; tail += ']'
        return '\x02' + a + '\x03' + tail
    t = re.sub(r'\[\[(.+?)\]\](?!\])', mark, t)
    t = re.sub(r'`([^`]+)`', lambda m: keep(m[1]), t)
    t = re.sub(r'\*\*([^*]+?)\*\*', '\x02\\1\x03', html.escape(t, quote=False))
    t = re.sub('\x01(\\d+)\x01', lambda m: '<code>' + html.escape(C[int(m[1])], quote=False) + '</code>', t)
    return t.replace('\x02', '<b>').replace('\x03', '</b>')


def blank(t):  # 빈칸 문장: [[답]] 은 남기고 나머지만 바꿈
    A = []
    def f(m):
        a, tail = m[1], ''
        while a.count(']') > a.count('['): a = a[:-1]; tail += ']'
        A.append(html.escape(a.replace('`', ''), quote=False)); return f'\x04{len(A)-1}\x04' + tail
    s = md(re.sub(r'\[\[(.+?)\]\](?!\])', f, t))
    return re.sub('\x04(\\d+)\x04', lambda m: '[[' + A[int(m[1])].replace('[', '&#91;').replace(']', '&#93;') + ']]', s)


def cells(l):
    out, cur, d = [], '', 0
    for ch in l.strip()[1:]:
        if ch == '`': d ^= 1
        if ch == '|' and not d: out.append(cur.strip()); cur = ''
        else: cur += ch
    return out


def table(L):
    R = [cells(x) for x in L]; k = max(map(len, R))
    return '<table>' + ''.join('<tr>' + ''.join(f'<{t}>{md(c)}</{t}>' for c in r + [''] * (k - len(r))) + '</tr>' for i, r in enumerate(R) for t in ['td' if i else 'th']) + '</table>'


def chapters(fs):
    D, n = {}, None
    for f in fs:
        for l in rd(f + '.txt'):
            if m := re.fullmatch(r'@(\d+)', l): n = int(m[1]); D[n] = []
            elif n: D[n].append(l)
    return D


def mcqs(f):
    out = []
    for b in re.split(r'\n(?=Q )', (H / f).read_text().strip()):
        stem, o, a, x, code = [], [], None, '', False
        for l in b.split('\n'):
            if l.startswith('```'): code = not code; stem.append(l)
            elif code: stem.append(l)
            elif l[:2] == 'Q ': stem.append(l[2:])
            elif l[:2] in ('- ', '* '):
                if l[0] == '*': a = len(o)
                o.append(md(l[2:]))
            elif l[:2] == '= ': x = md(l[2:])
            elif l.strip() and l.strip() != '!keep': stem.append(l)
        assert len(o) == 4 and a is not None and x, (f, stem)
        q, j = md(stem[0]), 1
        while j < len(stem):
            e = j + 1
            if stem[j].startswith('```'):
                while not stem[e].startswith('```'): e += 1
                q += '<pre>' + html.escape('\n'.join(stem[j + 1:e])) + '</pre>'; e += 1
            elif stem[j].startswith('|'):
                while e < len(stem) and stem[e].startswith('|'): e += 1
                q += table(stem[j:e])
            else: q += '<br>' + md(stem[j])
            j = e
        out.append(dict(q=q, o=o, a=a, x=x, keep='!keep' in b))
    return out


def parts():
    CH, G = chapters('abcdef'), chapters(['g1', 'g2', 'g3']); RES = json.loads((H / 'res.json').read_text())
    EX = {i: mcqs(f'q{i}.txt') for i in (1, 2, 3)}; used = {1: set(), 2: set(), 3: set()}
    first = [0]  # 실기 첫 단원의 새 번호
    esc = lambda t: html.escape(t, quote=False)
    T = dict(enumerate([x for x in rd('titles.txt') if x], 1)); T.update({int(x.split(' ', 1)[0]): x.split(' ', 1)[1] for x in rd('titles2.txt') if x})
    ref = lambda t: re.sub(r'(?<!\d)(2[2-6]\d)장', lambda m: f'{int(m[1]) - 222 + first[0]}단원', t)

    def unit(k):
        prac = k >= 222; u = dict(t=T[k], s=0, w=0, c='', m=[], b=[], ox=[], mt=[], sa=[], q=[]); g = [ref(x) for x in G.get(k, []) if x.strip()]; i = 0
        while i < len(g):
            j = i
            if g[i].startswith('|'):
                while j < len(g) and g[j].startswith('|'): j += 1
                u['c'] += table(g[i:j]); i = j
            elif g[i].startswith('예) '):
                while j < len(g) and g[j].startswith('예) '): j += 1
                u['c'] += '<div class="eg">' + ''.join(f'<p>{md(re.sub("`", "", x[3:]))}</p>' for x in g[i:j]) + '</div>'; i = j
            else: u['c'] += f'<p>{md(g[i])}</p>'; i += 1
        L = CH[k]; i = 0; ul = []; key = ''
        def close():
            nonlocal ul, key
            if ul: key += '<ul>' + ''.join(f'<li>{x}</li>' for x in ul) + '</ul>'; ul = []
        while i < len(L):
            l = L[i]; j = i + 1
            if not l.strip(): i += 1; continue
            if l.startswith('- '):
                ul.append(md(l[2:]))
                if '[[' in l and '□' not in l: u['b'].append(blank(l[2:]))
            elif l.startswith('|'):
                close()
                while j < len(L) and L[j].startswith('|'): j += 1
                key += table(L[i:j]); R = [cells(x) for x in L[i + 1:j]]
                if any('[[' in c for r in R for c in r):
                    pl = lambda s: re.sub(r'\[\[(.+?)\]\](?!\])', r'\1', s).replace('**', '')
                    P = [(pl(r[0]), pl(r[1])) for r in R if len(r) > 1 and r[1]]
                    if len({p[1] for p in P}) == len(P) and len({p[0] for p in P}) == len(P) and 3 <= len(P): u['mt'] = [[md(a), md(b)] for a, b in P[:5]]
            elif l.startswith('```'):
                close()
                while not L[j].startswith('```'): j += 1
                key += '<pre>' + html.escape('\n'.join(L[i + 1:j])) + '</pre>'; j += 1
            elif l.startswith('~ '):
                if prac or '실습' in l or '준비' in l: u['c'] = f'<p>{md(l[2:])}</p>' + u['c']
                else: u['m'].append(md(l[2:]))
            elif l.startswith('M '):
                s, ids = l[2:].split()
                for x in ids.split(','): used[int(s)].add(int(x)); u['q'].append(dict(EX[int(s)][int(x) - 1]))
            elif l.startswith('o '):
                q, a = l[2:].split(' => '); ox, why = a.split(' / ', 1); u['ox'].append([md(q), ox, md(why)])
            elif l.startswith('? '): q, a = l[2:].split(' => '); u['sa'].append([md(q), md(a)])
            elif re.match(r'E!? ', l):
                s, q, f = l.split(' ', 1)[1].split(' | '); u['sa'].append([f'<em class="tg">{s}</em> {md(q)}', f'{esc(RES[l])}<br><code>{esc(f)}</code>' + (' (배열 수식)' if l[1] == '!' else '')])
            elif l.startswith('W '): s, q, f, c = l[2:].split(' | '); u['sa'].append([f'<em class="tg">{s}</em> {md(q)}', f'{esc(RES[l])}행<br><code>{esc(f)}</code>'])
            elif l.startswith('P '): u['sa'].append([f'<em class="tg">피벗원본</em> {md(l[2:].split(" | ")[0])}', esc(RES[l])])
            elif l.startswith('Q '): a = l[2:].split(' | '); u['sa'].append([f'<em class="tg">SQL</em> {md(a[0])}', f'<code>{esc(a[1])}</code><br>결과: {esc(RES[l])}'])
            elif not l.startswith('X '): raise ValueError((k, l))
            i = j
        close(); u['c'] += key
        if not u['c']: u['c'] = '<p>앞에서 배운 내용을 실제 시험 모양으로 풀어 봐요. 틀린 문제는 풀이를 읽고 그 단원의 개념을 다시 보세요.</p>'
        if prac: u['f'] = 1
        if 66 <= k <= 75: u['w'] = 1  # 2027년에 새로 들어온 인공지능 단원
        return u
    N = ['컴퓨터 일반', '스프레드시트 일반', '데이터베이스 일반']
    P = [dict(t=f'{i+1}과목 {N[i]}', u=[unit(k) for k in range(*r)]) for i, r in enumerate([(1, 76), (76, 157), (157, 209)])]
    more = [unit(k) for k in range(209, 220)]
    EX[2][23]['q'] = EX[2][22]['q'][EX[2][22]['q'].index('<table>'):] + EX[2][23]['q'].replace('위 문제의 표에서', '위 표에서')
    for s in (1, 2, 3):
        R = [dict(q) for i, q in enumerate(EX[s], 1) if i not in used[s]]; c = -(-len(R) // 6); z = -(-len(R) // c)
        for a in range(c): more.append(dict(t=f'더 풀기: {N[s-1]} {a+1}', s=0, w=0, c='<p>아직 풀지 않은 문제를 모았어요. 시간을 재고 풀어 보세요.</p>', m=[], b=[], ox=[], mt=[], sa=[], q=R[a*z:(a+1)*z]))
    first[0] = 208 + len(more) + 1
    P.append(dict(t='필기 마무리', u=more))
    P.append(dict(t='실기 엑셀', u=[unit(k) for k in (*range(222, 238), 257, 258, 259, 260)])); P.append(dict(t='실기 액세스', u=[unit(k) for k in (*range(238, 253), 262, 263, 264)]))
    mocks = [dict(t=f'필기 모의시험 {n}회', min=60, cut=[8] * 3, sec=[[f'{i+1}과목 {N[i]}', 20] for i in range(3)], q=sum((mcqs(f'{c}{i}.txt') for i in (1, 2, 3)), [])) for n, c in enumerate('mnox', 1)]
    s, L, i = '', rd('sum.md'), 0
    while i < len(L):
        l, j = L[i], i + 1
        if l.startswith('|'):
            while j < len(L) and L[j].startswith('|'): j += 1
            s += table([x.replace('|!', '|', 1) for x in L[i:j]])
        elif l.startswith('#'): s += '' if l.startswith('# ') else f'<h3>{md(l.lstrip("# "))}</h3>'
        elif l.startswith(('- ', '> ')): s += f'<p>{md(l[2:])}</p>'
        elif l.strip(): s += f'<p>{md(l)}</p>'
        i = j
    return P, mocks, s
