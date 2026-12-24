# 프랑스어 학습지

처음부터 DALF C1까지 가는 과정입니다. 사이트 주소(GitHub Pages를 켠 뒤): https://chaehyun05.github.io/lan/fr/

| 파일 | 내용 |
|---|---|
| `course/outline.js` | 전체 과정의 목차 (PART, 장, 소단원 제목) |
| `course/part1.js` ~ `part8.js` | 65장 본문: 설명, 예문, 문제, 지문, 단어 |
| `course/verbs.js` | 동사 60개의 변화표 (자료: LEFFF, LGPL-LR, `verbs-LICENSE.txt`) |
| `course/sheets.js` | 전체 과정 문제집의 쪽 모양과 추천 순서(`PATH`) |
| `data.js`, `sheets.js` | 여행 20일 과정, 알파벳 |
| `app.js`, `style.css` | 사이트 화면 |
| `pdf/` | 저장용 PDF |
| `tools/build_pdf.py`, `tools/build_course_pdf.py` | 내용을 바꾼 뒤 PDF를 다시 만드는 스크립트 |

## 본문 형식 (`course/partN.js`)

줄의 첫 글자로 구별합니다. `@5` 장 시작, `+프랑스어|발음|뜻` 단어, `#5-1` 소단원 시작, `-프랑스어|뜻` 예문,
`?문제|정답|오답|오답` 문제, `=칸|칸|칸` 표, `~제목`과 `~~문단` 지문, `!과제` 써 보기. 나머지 줄은 설명입니다.
소단원 번호는 푼 기록과 이어지므로 바꾸지 마세요. 지문은 연습용으로 새로 쓴 글입니다.

글꼴: Andika, Jua, Gothic A1 (SIL OFL). PDF 합치기: pdf-lib (MIT).
