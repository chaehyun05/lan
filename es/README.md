# 하루 두 장 스페인어

왕초보부터 시작하는 28일 스페인어 학습지 사이트입니다.

사이트 주소(GitHub Pages를 켠 뒤): https://chaehyun05.github.io/lan/es/

## GitHub Pages 켜기

저장소의 Settings → Pages → Source를 `Deploy from a branch`, Branch를 `main` / `(root)`로 고르고 저장합니다.

## 파일

| 파일 | 내용 |
|---|---|
| `js/data.js` | 단어, 문장, 문제, 대화, 알파벳 |
| `js/book.js` | 문제집 쪽 모양 (사이트와 PDF가 함께 사용) |
| `js/app.js`, `css/site.css` | 사이트 화면 |
| `pdf/` | 저장용 PDF (전체, 날짜별, 단어장, 알파벳, 지갑 카드) |
| `tools/build_pdf.py` | `js/data.js`를 바꾼 뒤 PDF를 다시 만드는 스크립트 |

글꼴: Pretendard, Patrick Hand (SIL OFL). PDF 합치기: pdf-lib (MIT).
