"""src/*.txt(내용)와 toc*.txt(차례)를 읽어 과목별 data.js를 만듭니다."""
import json, pathlib, re
HERE = pathlib.Path(__file__).resolve().parent
SRC, ROOT = HERE / "src", HERE.parent
BOOKS = [
    ("manners", "예절과 기본 소양", "인사, 식사, 직장, 세계 상식까지 처음부터", "#b83c74", 1, ""),
    ("knowledge", "교양 상식 백과", "우리말, 역사, 지리, 경제, 과학, 예술", "#4a55c9", 2, ""),
    ("finance", "금융 실전", "통장, 대출, 카드, 세금, 금융사기 예방", "#1c7c54", 3, "2026년 12월에 확인한 내용이에요. 금리, 세금, 한도는 바뀔 수 있으니 실제로 신청하기 전에 금융회사나 공공기관에서 확인하세요."),
    ("law", "법률과 권리", "계약, 노동, 집, 소송, 내 권리 지키기", "#7a4b2a", 3, "2026년 12월에 확인한 내용이며 법률 자문이 아니에요. 실제 사건은 대한법률구조공단(132)이나 변호사와 상담하세요."),
    ("career", "취업과 직장생활", "이력서, 면접, 문서, 보고, 회의", "#0e7490", 3, ""),
    ("protocol", "매너와 국제 의전", "사회 예절, 행사, 좌석, 외교 의전", "#84358a", 3, ""),
    ("logic", "논리와 추리", "추론, 규칙 찾기, 오류, 문제 해결", "#b9500b", 3, ""),
    ("words", "어휘와 문해력", "낱말, 맞춤법, 글 읽기, 글쓰기", "#6b6100", 3, ""),
]
THIRD = {"finance": 1, "law": 2, "career": 3, "protocol": 4, "logic": 5, "words": 6}


def hanja():
    """words-hanja.txt: 앞은 단원별 한자어, 빈 줄 뒤는 글자별 뜻과 소리. 단원 번호 → [[낱말, 한자, [[글자, 뜻과 소리]]]]"""
    a, b = (SRC / "words-hanja.txt").read_text().strip().split("\n\n")
    D = {}
    for x in b.replace("\n", "|").split("|"):
        c, m = x.split(" ", 1)
        assert c not in D, ("두 번 적은 글자", c)
        D[c] = m
    H, used = {}, set()
    for l in a.split("\n"):
        n, rest = l.split(" ", 1)
        H[int(n)] = L = []
        for w, h in re.findall(r"([가-힣][가-힣 ]*)=([^가-힣=]+?)(?= [가-힣]|$)", rest):
            cs, sy, out = h.replace(" ", ""), w.replace(" ", ""), []
            for i, c in enumerate(cs):
                ms = D[c].split("/"); used.add(c)
                m = next((x for x in ms if x[-1] == sy[i]), ms[0])
                out.append([c, m if m[-1] == sy[i] else f"{m}({sy[i]})"])
            L.append([w, h, out])
    assert used == set(D), ("안 쓰는 글자", set(D) - used)
    return H


def toc(book, src):
    lines = (SRC / f"toc{src}.txt").read_text().splitlines()
    if src == 3:
        heads = [i for i, l in enumerate(lines) if "학습지" in l] + [len(lines)]
        k = THIRD[book]
        lines = lines[heads[k - 1] + 1:heads[k]]
    parts = []
    for l in lines:
        l = l.strip()
        if m := re.match(r"PART \d+\. (.+)", l):
            parts.append({"t": m[1], "u": []})
        elif m := re.match(r"(?:- CH)?(\d+)\. (.+)", l):
            parts[-1]["u"].append((int(m[1]), m[2]))
    return parts


def units(book):
    out = {}
    for block in re.split(r"^#", (SRC / f"{book}.txt").read_text(), flags=re.M)[1:]:
        n, *ls = block.strip().split("\n")
        u = {"f": []}
        for l in ls:
            if l[:2] in ("X ", "O ", "Q "):
                q, a = l[2:].split(" / ", 1)
                u["q"] = [l[0], q, a]
            elif l[:2] == "T ":
                u["h"], u["r"] = l[2:].split("|"), []
            elif l[0] == "|":
                u["r"].append(l[1:].split("|"))
            elif l[0] == "!":
                u["test"] = [int(x) for x in l[1:].split(",")]
            elif l[0] == "=":
                b, k = l[1:].split("#")
                u = dict(units(b)[int(k)])
            else:
                assert len(re.findall(r"\[[^\]]+\]", l)) == 1, (book, n, l)
                u["f"].append(l)
        assert "test" in u or "r" in u or (len(u["f"]) >= 2 and "q" in u), (book, n)
        out[int(n)] = u
    return out


def chunks(us):
    k = -(-len(us) // 4)
    size, extra = divmod(len(us), k)
    i = 0
    for j in range(k):
        s = size + (j < extra)
        yield us[i:i + s]
        i += s


def build(b):
    book, name, sub, color, src, note = b
    U, parts, days = units(book), [], []
    if book == "words":
        for n, h in hanja().items():
            U[n]["hj"] = h
    for pi, p in enumerate(toc(book, src)):
        run = []

        def flush():
            for c in chunks(run) if run else []:
                days.append({"p": pi, "k": "learn", "u": c})
            run.clear()
        us = []
        for n, t in p["u"]:
            u = {"n": n, "t": t, **U.pop(n)}
            us.append(u)
            if "r" in u:
                flush()
                k = -(-len(u["r"]) // 25)
                for j in range(k):
                    days.append({"p": pi, "k": "table", "u": [u], "s": [j * 25, j * 25 + 25], "t": t + (f" {j + 1}" if k > 1 else "")})
            elif "test" in u:
                flush()
                days.append({"p": pi, "k": "test", "u": [], "from": [x - 1 for x in u["test"]], "c": 3 if len(u["test"]) > 9 else 2, "t": t})
            else:
                run.append(u)
        flush()
        if not any("test" in u for u in us):
            days.append({"p": pi, "k": "test", "u": [], "from": [pi], "c": 1, "t": f"{pi + 1}파트 확인 시험"})
        parts.append({"t": p["t"], "u": us})
    assert not U, (book, "차례에 없는 단원", list(U))
    for i, d in enumerate(days):
        d["d"] = i + 1
        d["u"] = [u["n"] for u in d["u"]]
        d.setdefault("t", next((u["t"] for p in parts for u in p["u"] if d["u"] and u["n"] == d["u"][0]), ""))
    return {"id": book, "name": name, "sub": sub, "color": color, "note": note, "parts": parts, "days": days}


def main():
    out = []
    for b in BOOKS:
        B = build(b)
        d = ROOT / B["id"]
        d.mkdir(exist_ok=True)
        (d / "data.js").write_text("const BOOK=" + json.dumps(B, ensure_ascii=False, separators=(",", ":")) + ";\n")
        (d / "index.html").write_text((HERE / "book.html").read_text().replace("{{name}}", B["name"]).replace("{{sub}}", B["sub"]))
        n = sum(len(p["u"]) for p in B["parts"])
        out.append({"id": B["id"], "name": B["name"], "sub": B["sub"], "color": B["color"], "units": n, "days": len(B["days"])})
    (ROOT / "books.js").write_text("const BOOKS=" + json.dumps(out, ensure_ascii=False, indent=1) + ";\n")
    return out


if __name__ == "__main__":
    for b in main():
        print(b["name"], b["units"], "단원", b["days"], "일")
