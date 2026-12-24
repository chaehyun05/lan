# 일본어 학습지

글자부터 JLPT N2까지 105장 교재와 30일 여행 학습지입니다.

| 파일 | 내용 |
|---|---|
| `book/*.txt` | 교재 원고 (목차 97장 + 보충 8장). 형식은 `tools/book.py` 맨 위에 있음 |
| `book.js` | 원고로 만든 파일. 직접 고치지 않음 |
| `path.js` | 배우는 순서와 단계 |
| `render.js` | 교재 모양 (사이트와 PDF가 함께 사용) |
| `data.js`, `strokes.js` | 30일 과정 내용, 획순 |
| `app.js`, `style.css` | 사이트 화면 |
| `pdf/` | `book.pdf` 전체, `ch-*.pdf` 장별, `book-words.pdf` 단어장, `all.pdf`·`day-*.pdf` 30일 과정, `kana.pdf` 글자표 |

원고를 고친 뒤 (Chrome, Noto CJK 글꼴, Python의 playwright·pypdf·fugashi·unidic-lite 필요):

    cd tools && npm install
    python3 book.py && node build_book.js && python3 pdf_book.py   # 교재
    node build.js && python3 pdf.py                                # 30일 과정

한자 읽기는 자동으로 달립니다. 틀리면 `tools/readings.json`에 넣거나 원고에 `{漢字:よみ}`로 적습니다.

획순: [KanjiVG](https://kanjivg.tagaini.net) (© Ulrich Apel, CC BY-SA 3.0)에서 필요한 글자를 골라 형식을 바꿨고, `strokes.js`는 같은 조건을 따릅니다. 글꼴: Jua, Klee One (SIL OFL). PDF 합치기: pdf-lib (MIT).
