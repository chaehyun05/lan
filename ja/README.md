# 30일 여행 일본어

| 파일 | 내용 |
|---|---|
| `data.js` | 단어, 표현, 문제, 대화 (사이트와 PDF가 함께 사용) |
| `strokes.js` | 획순 데이터 |
| `app.js`, `style.css` | 사이트 화면 |
| `pdf/` | 전체, 날짜별, 단어장, 글자표 PDF |
| `tools/` | PDF를 다시 만드는 스크립트 |

`data.js`를 바꾼 뒤 PDF 다시 만들기 (Chrome, Noto CJK 글꼴, Python의 playwright와 pypdf 필요):

    cd tools && npm install && node build.js && python3 pdf.py

획순: [KanjiVG](https://kanjivg.tagaini.net) (© Ulrich Apel, CC BY-SA 3.0)에서 필요한 글자를 골라 형식을 바꿨고, `strokes.js`는 같은 조건을 따릅니다. 글꼴: Jua, Klee One (SIL OFL). PDF 합치기: pdf-lib (MIT).
