# 중국어 한 장씩

왕초보부터 HSK 4급까지 가는 중국어 학습지입니다. PART 1~10의 79장, 보충 10장, 모의고사 1회, 여행 속성 20일 과정이 있습니다. `index.html`이 시작 파일입니다.

- `js/course.js` 전 과정 내용과 모의고사, `js/data.js` 병음표와 여행 20일, `js/app.js` 화면 동작, `js/pages.js` 장마다 문제집 쪽 수
- `pdf/course-full.pdf` 전 과정 문제집, `pdf/ch/` 장별 문제집(마지막 쪽이 정답)과 모의고사, `pdf/words-all.pdf` 전체 단어장
- `pdf/chinese-*.pdf`, `pdf/day-*.pdf`, `pdf/test-*.pdf` 여행 20일 문제집, 병음표, 회화 카드
- `pages/`, `pages/ch/` 문제집 탭에 보이는 쪽 그림
- 브라우저 저장 이름: `zh-sheet-v1` (기록이 이어지도록 장 번호 `c1`~`c79`, `s1`~`s10`, `d1`~`d20`은 바꾸지 않습니다)

## 내용을 고칠 때

전 과정은 `tools/chapters/*.txt`에서 고칩니다. 줄 첫 글자의 뜻은 다음과 같습니다.

| 글자 | 내용 |
| --- | --- |
| `@` | 장 번호, 제목, 목표 (보충은 붙일 PART 번호까지) |
| `G` / `e` | 개념 제목과 설명 / 예문과 뜻 |
| `d` / `r` | 대화 / 읽기 글 |
| `w` | 단어와 뜻, `;`로 구분 |
| `q` | 문제, 정답, 오답 둘, 해설 |

병음은 `course.py`가 붙입니다. 틀리게 읽는 글자는 `得[děi]`처럼 적습니다. 모의고사는 `chapters/mock.txt`, 여행 20일은 `data.py`, 병음표는 `abc_zh.py`입니다.

```
cd tools
pip install pypinyin playwright && playwright install chromium
npm i lxgw-wenkai-webfont@1.7.0 @fontsource/jua @fontsource/andika @fontsource/ibm-plex-sans-kr
python3 course.py && python3 course_book.py && python3 words_pdf.py   # 전 과정
python3 book.py && python3 pdf.py && python3 site_data.py             # 여행 20일, 병음표
```

쪽 그림은 `pdf/course-full.pdf`를 88dpi로 바꿔 `pages/ch/장-쪽.webp`로 저장합니다.
