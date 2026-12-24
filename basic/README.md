# 기초 상식 학습지

사이트 주소: https://chaehyun05.github.io/lan/basic/

예절, 교양 상식, 금융, 법률, 직장, 의전, 논리, 어휘 8과목입니다. 과목마다 자기 폴더에 `index.html`, `data.js`, `pdf/`가 있습니다.

| 파일 | 내용 |
|---|---|
| `tools/src/*.txt` | 학습 내용과 차례 (여기를 고칩니다) |
| `tools/data.py` | 내용을 날짜별로 나누어 `data.js`를 만듦 |
| `tools/build_pdf.py` | `data.js`와 PDF를 모두 다시 만듦 |
| `sheet.js`, `sheet.css` | 학습지 모양 (사이트와 PDF가 함께 사용) |
| `app.js`, `style.css` | 과목 페이지 화면 |

내용 적는 법: `#번호` 아래에 배우는 문장을 쓰고 핵심어 하나를 `[ ]`로 감쌉니다. `O 문장 / 설명`, `X 문장 / 설명`, `Q 질문 / 답`은 문제가 됩니다. `T 제목|제목`과 `|낱말|뜻`은 표가 됩니다.

어휘 과목의 한자는 `tools/src/words-hanja.txt`에 있습니다. 앞쪽은 단원마다 `낱말=漢字`, 빈 줄 뒤는 글자마다 `漢 뜻 소리`입니다. 본문에 처음 나오는 자리에 ‘조식 (朝食)’처럼 붙고, 단원 맨 아래에 ‘아침 조, 밥 식’이 나옵니다. 고친 뒤 `python3 basic/tools/build_pdf.py words`를 실행합니다.

금융과 법률은 2026년 12월에 확인한 내용입니다. 해마다 최저임금, 국민연금, 노동법, 임대차 규정을 다시 확인하세요.

글꼴: Jua, Gothic A1 (SIL OFL). PDF 합치기: pdf-lib (MIT).
