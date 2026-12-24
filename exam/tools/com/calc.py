"""실습 문제의 답을 실습 파일로 계산해 res.json 에 적습니다(LibreOffice, openpyxl 필요). 문제의 수식이나 SQL을 고친 뒤 실행하세요."""
import csv, datetime as dt, json, pathlib, re, sqlite3, subprocess, tempfile
from openpyxl import load_workbook
from openpyxl.worksheet.formula import ArrayFormula
H = pathlib.Path(__file__).resolve().parent; P = H.parents[2] / 'com/files'; RES, bad = {}, []
L = [l for f in 'abcdef' for l in (H / f'{f}.txt').read_text().split('\n')]
E = []
for l in L:
    if re.match(r'E!? ', l): s, q, f = l.split(' ', 1)[1].split(' | '); E.append((l, s.strip(), f.strip(), l[1] == '!'))
    elif l.startswith('W '): s, q, f, c = l[2:].split(' | '); E.append((l, s.strip(), c.strip(), False))
wb = load_workbook(P / 'excel-practice.xlsx')
for i, (l, s, f, arr) in enumerate(E, 1):
    f = f.replace('RANK.EQ', '_xlfn.RANK.EQ'); c = f'BA{i}'; wb[s][c].value = ArrayFormula(c, f) if arr else f
T = tempfile.mkdtemp(); wb.save(T + '/ev.xlsx')
subprocess.run(['soffice', '--headless', '--convert-to', 'xlsx', '--outdir', T + '/o', T + '/ev.xlsx'], capture_output=True)
wv = load_workbook(T + '/o/ev.xlsx', data_only=True)
for i, (l, s, f, arr) in enumerate(E, 1):
    v = wv[s][f'BA{i}'].value
    if isinstance(v, float): v = int(v) if abs(v - round(v)) < 1e-9 else round(v, 4)
    if v is None or str(v).startswith('#'): bad.append((l, v))
    RES[l] = f'{v:,}' if isinstance(v, int) and abs(v) >= 10000 else str(v)
PV = [dict(mon=int(r['판매일'][5:7]), r=r['지역'], c=r['분류'], q=int(r['수량']), m=int(r['매출액'])) for r in csv.DictReader(open(P / 'pivot.csv', encoding='utf-8-sig'))]
w = load_workbook(P / 'access-data.xlsx'); db = sqlite3.connect(':memory:')
for t in w.sheetnames:
    R = list(w[t].iter_rows(values_only=True)); db.execute(f'create table {t}({",".join(R[0])})')
    db.executemany(f'insert into {t} values({",".join("?" * len(R[0]))})', [[str(x.date()) if isinstance(x, dt.datetime) else int(x) if isinstance(x, bool) else x for x in r] for r in R[1:]])
for l in L:
    if l.startswith('Q '):
        try: r = db.execute(l[2:].split(' | ')[-1].rstrip(';')).fetchall()
        except Exception as e: bad.append((l, str(e))); continue
        if not r: bad.append((l, '결과 없음'))
        RES[l] = ' / '.join(' · '.join(f'{x:g}' if isinstance(x, float) else str(x) for x in t) for t in r)
    elif l.startswith('P '): q, c, v = l[2:].split(' | '); RES[l] = f'{sum(d[v.strip()] for d in PV if eval(c, {}, d)):,}'
(H / 'res.json').write_text(json.dumps(RES, ensure_ascii=False, indent=0)); print(len(RES), '개 계산, 문제:', bad)
