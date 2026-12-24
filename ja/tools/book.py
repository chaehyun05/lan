"""book/*.txt (교재 원고)를 읽어 book.js를 만든다.  python3 book.py [--check]
원고 형식: P 부 / # 장|제목|수준|목표 / > 설명 / + 표 / * 문형|설명|예문|뜻 / ! 주의 / T·t 읽기 / L·l 듣기 / w 단어=읽기=뜻; / ? 문제|정답|오답|오답|오답|해설 (※로 시작하면 후리가나 없음)
예문에서 읽기를 직접 정하려면 {漢字:よみ}."""
import glob, json, random, re, sys
import fugashi
tag = fugashi.Tagger()
KAN = r'[\u4e00-\u9fff々〆ヶ]'
JA = re.compile(r'\{[^{}]+\}|[\u3040-\u30ff\u4e00-\u9fff々ー〇]+')
h = lambda s: ''.join(chr(ord(c) - 96) if 'ァ' <= c <= 'ヶ' else c for c in s)
FIX = json.load(open('readings.json', encoding='utf-8'))
TOK = dict(zip('間 開く 様 方 的 未 諸 買 泳 遊 飲 燃 込む 何 鉢 化 安 収 供 歳'.split(), 'あいだ あく さま かた てき み しょ か およ あそ の も こむ なに はち か やす しゅう きょう さい'.split()))
WORDS, seen = {}, {}
def split(sur, rd):
    """앞뒤 히라가나를 떼고 한자 부분에만 읽기를 단다"""
    if not re.search(KAN, sur): return sur
    parts = re.split(f'({KAN}+)', sur); pat = ''.join('(.+?)' if re.match(KAN, p) else re.escape(h(p)) for p in parts if p)
    m = re.fullmatch(pat, h(rd))
    if not m: return '{%s|%s}' % (sur, h(rd))
    it = iter(m.groups()); return ''.join('{%s|%s}' % (p, next(it)) if re.match(KAN, p) else p for p in parts if p)
def run(t):
    if t[0] == '{':
        a, b = t[1:-1].split(':'); return split(a, b)
    out, i = '', 0
    keys = sorted(FIX, key=len, reverse=True)
    while i < len(t):
        k = next((k for k in keys if t.startswith(k, i)), None)
        if k: out += split(k, FIX[k]); i += len(k); continue
        j = i + 1
        while j < len(t) and not any(t.startswith(k, j) for k in keys): j += 1
        for w in tag(t[i:j]):
            s = w.surface
            if re.search(KAN, s):
                r = TOK.get(s) or h(w.feature.kana or ''); seen.setdefault((s, r), t); out += split(s, r) if r else s
            else: out += s
        i = j
    return out
def rb(t):
    out, p = '', 0
    for m in JA.finditer(t):
        out += t[p:m.start()]; g = m.group(); p = m.end()
        out += g if (re.match(r'\([ぁ-ん·, ]+', t[p:]) or not re.search(KAN, g)) else run(g)
    return out + t[p:]
# ---- 한글 발음 ----
_K = dict(zip('ア イ ウ エ オ カ キ ク ケ コ サ シ ス セ ソ タ チ ツ テ ト ナ ニ ヌ ネ ノ ハ ヒ フ ヘ ホ マ ミ ム メ モ ヤ ユ ヨ ラ リ ル レ ロ ワ ヲ ガ ギ グ ゲ ゴ ザ ジ ズ ゼ ゾ ダ ヂ ヅ デ ド バ ビ ブ ベ ボ パ ピ プ ペ ポ ヴ'.split(),
  '아 이 우 에 오 카 키 쿠 케 코 사 시 스 세 소 타 치 츠 테 토 나 니 누 네 노 하 히 후 헤 호 마 미 무 메 모 야 유 요 라 리 루 레 로 와 오 가 기 구 게 고 자 지 즈 제 조 다 지 즈 데 도 바 비 부 베 보 파 피 푸 페 포 부'.split()))
_V = {'ャ': 2, 'ュ': 17, 'ョ': 12, 'ァ': 0, 'ィ': 20, 'ゥ': 13, 'ェ': 5, 'ォ': 8}
def hangul(k):
    k = ''.join(chr(ord(c) + 96) if 'ぁ' <= c <= 'ゖ' else c for c in k); out = []
    for i, c in enumerate(k):
        n = next((x for x in k[i+1:] if x != ' '), ''); nx = k[i+1:i+2]
        if c in _K: out.append(_K[c])
        elif c in _V and out and '가' <= out[-1] <= '힣':
            b = ord(out[-1]) - 0xAC00; ini = b // 588; v = _V[c]
            if k[i-1] in 'フヴ' and c in 'ァィェォ': ini = 17 if k[i-1] == 'フ' else 7
            elif k[i-1] == 'ウ': v = {'ィ': 16, 'ェ': 15, 'ォ': 14, 'ァ': 9}.get(c, v)
            elif ini in (9, 14, 12) and c in 'ェ': v = 7 if ini == 9 else 5
            out[-1] = chr(0xAC00 + ini * 588 + v * 28)
        elif c in 'ンッ' and out and '가' <= out[-1] <= '힣' and (ord(out[-1]) - 0xAC00) % 28 == 0:
            if c == 'ン': f = 16 if n and n in 'マミムメモバビブベボパピプペポ' else 4 if n and n in 'サシスセソタチツテトナニヌネノザジズゼゾダヂヅデドラリルレロ' else 21
            else: f = 1 if nx and nx in 'カキクケコ' else 17 if nx and nx in 'パピプペポ' else 19
            out[-1] = chr(ord(out[-1]) + f)
        elif c in 'ンッ': out.append('응' if c == 'ン' else '')
        else: out.append(c)
    return ''.join(out)
ROW = {}
for v, cs in dict(a='あかさたなはまやらわがざだばぱゃ', i='いきしちにひみりぎじぢびぴ', u='うくすつぬふむゆるぐずづぶぷゅ', e='えけせてねへめれげぜでべぺ', o='おこそとのほもよろをごぞどぼぽょ').items():
    for c in cs: ROW[c] = v
def longv(k, verb=False):
    """가나 읽기를 긴 소리(ー)로. verb면 끝의 う는 그대로 읽는다"""
    k = h(k); o = ''
    for i, c in enumerate(k):
        p = ROW.get(k[i-1]) if i else None
        if p and (c == 'う' and p in 'ou' and not (verb and i == len(k) - 1) or c == 'い' and p in 'ei' or c == 'あ' and k[i-1] in 'かばさまは' and p == 'a' or c == 'お' and p == 'o' or c == 'え' and p == 'e'): o += 'ー'
        else: o += c
    return o
SP = {'一人二個': 'ひとり にこ', '窓が開い': 'まどが あい', '気に入': 'きに い', 'お腹が空': 'おなかが す', '口を開く': 'くちを ひらく'}
def pron(t):
    t = re.sub(r'\{([^:}]+):([^}]+)\}', r'\1', t); out, i, last, prev = [], 0, '', ' '; keys = sorted(FIX, key=len, reverse=True)
    while i < len(t):
        k = next((k for k in keys if t.startswith(k, i)), None)
        if k: last = 'FIX'; prev = ' '; out.append(' ' + longv(SP.get(k, FIX[k]))); i += len(k); continue
        j = i + 1
        while j < len(t) and not any(t.startswith(k, j) for k in keys): j += 1
        for w in tag(t[i:j]):
            f = w.feature; s = w.surface; p = f.pos1 or ''
            r = longv(TOK[s]) if s in TOK else 'ッテ' if s == 'って' else (f.pron if re.search(r'[\u3040-\u9fff]', s) and f.pron and f.pron != '*' else s)
            glue = (re.fullmatch('[一二三四五六七八九十百千万]+', prev) and re.search(KAN, s)) or p in ('助詞', '助動詞', '接尾辞', '補助記号', '記号') or last in ('お', 'ご') or (last == 'FIX' and (re.fullmatch(r'[ぁ-ん]{1,3}', s) or re.fullmatch(KAN, s))) or (p == '動詞' and (f.pos2 or '').startswith('非自立') and prev in ('て', 'で', 'V', 'ん')) or prev in '・「'
            out.append(('' if glue else ' ') + r); last = s if p == '接頭辞' or s in 'おご' else ''; prev = 'V' if p in ('動詞', '助動詞') else s
        i = j
    return re.sub(r' +', ' ', hangul(''.join(out)).replace('。', '.').replace('、', ', ').replace('？', '?').replace('！', '!')).strip()
def wpron(w, k):
    ts = tag(w)
    if ''.join(h(x.feature.kana or x.surface) for x in ts) == h(k) and all(x.feature.pron and x.feature.pron != '*' for x in ts): return hangul(''.join(x.feature.pron for x in ts))
    return hangul(longv(k, ts[-1].feature.pos1 == '動詞'))
EASY = lambda c: c['n'] <= 40 or c['n'] in (98, 99, 100, 103)
def parse():
    B, part, err = [], None, []
    for f in sorted(glob.glob('../book/*.txt')):
        for no, l in enumerate(open(f, encoding='utf-8'), 1):
            l = l.rstrip('\n')
            if not l.strip(): continue
            k, v = l[0], l[2:]; c = v.split('|'); e = lambda m: err.append(f'{f}:{no} {m}: {l[:60]}')
            if k == 'P': part = [int(c[0]), c[1], c[2]]
            elif k == '#': cur = dict(n=int(c[0]), t=c[1], l=c[2], g=c[3], p=part, b=[], w=[], q=[]); B.append(cur); len(c) == 4 or e('장')
            elif k in '>!': cur['b'].append([k, rb(v)])
            elif k == '+':
                if cur['b'] and cur['b'][-1][0] == '+' and (len(c) == len(cur['b'][-1][1][0])): cur['b'][-1][1].append(c)
                else: cur['b'].append(['+', [c]])
            elif k == '*':
                (len(c) >= 4 and len(c) % 2 == 0) or e('문형'); cur['b'].append(['*', rb(c[0]), rb(c[1]), [[rb(c[i]), rb(c[i+1])] + ([pron(c[i])] if EASY(cur) else []) for i in range(2, len(c)-1, 2)]])
            elif k in 'TL': cur['b'].append([k, v, []])
            elif k in 'tl':
                len(c) == 2 or e('지문'); s = None; a = c[0]
                if k == 'l': s, a = a.split(':', 1)
                cur['b'][-1][2].append([rb(a), c[1], pron(a) if EASY(cur) else '', rb(s) if s else ''])
            elif k == 'w':
                for x in v.split(';'):
                    y = x.split('=')
                    if len(y) != 3: e('단어 ' + x); continue
                    cur['w'].append(y + [wpron(y[0], y[1])]); WORDS.setdefault(y[0], set()).add(y[1])
            elif k == '?':
                if len(c) != 6: e('문제'); continue
                if len(set(c[1:5])) != 4: e('선택지 중복')
                raw = c[0].startswith('※'); r = (lambda s: s) if raw else rb
                o = c[1:5]; random.Random(f"{cur['n']}-{len(cur['q'])}").shuffle(o)
                cur['q'].append([r(c[0].lstrip('※')), [r(x) for x in o], o.index(c[1]), rb(c[5])])
            else: e('?')
    for c in B:
        for b in c['b']:
            if b[0] == '+':
                hd = b[1][0]; rdc = any('읽기' in x for x in hd)
                b[1] = [[x if rdc else rb(x) for x in r] for r in b[1]]
    return B, err
if __name__ == '__main__':
    B, err = parse(); print(*err, sep='\n')
    ws = {(w[0], w[1]) for c in B for w in c['w']}
    print(len(B), '장', sum(len(c['w']) for c in B), '단어', len(ws), '중복 제외', sum(len(c['q']) for c in B), '문제')
    if '--check' in sys.argv:
        print('== 단어 읽기가 분석기와 다름')
        print(' '.join(f'{a}={b}<{x}>' for a, b in sorted(ws) if re.search(KAN, a) and (x := ''.join(h(w.feature.kana or w.surface) for w in tag(a))) != h(b)))
        print('== 예문 읽기 (단어장에 없는 것)')
        print(' '.join(f'{s}:{r}' for (s, r) in sorted(seen) if r not in WORDS.get(s, set())))
    json.dump(B, open('/tmp/book.json', 'w'), ensure_ascii=False)
    open('../book.js', 'w', encoding='utf-8').write('// tools/book.py가 book/*.txt로 만든 파일. 직접 고치지 않는다. {漢字|かんじ}는 후리가나.\nconst BOOK=' + json.dumps(B, ensure_ascii=False, separators=(',', ':')) + ';\nif(typeof module!=="undefined")module.exports=BOOK;\n')
