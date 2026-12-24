# 하루 한 장 학습지

사이트 주소(GitHub Pages를 켠 뒤): https://chaehyun05.github.io/lan/

GitHub Pages 켜기: Settings → Pages → Source `Deploy from a branch`, Branch `main` / `(root)` → Save

외국어, 자격증, 코딩테스트, 기초 상식 학습지를 모은 사이트입니다. 첫 화면에서 과목을 고르면 오늘 분량을 PDF 하나로 받습니다.

| 폴더 | 내용 |
| --- | --- |
| `fr/` | 프랑스어 |
| `ja/` | 일본어 |
| `zh/` | 중국어 |
| `es/` | 스페인어 |
| `info/` | 정처기(정보처리기사 필기) |
| `fund/` | 투운사(투자자산운용사) |
| `com/` | 컴활(컴퓨터활용능력 1급 필기·실기), 실습 파일은 `com/files/` |
| `han/` | 한능검(한국사능력검정시험 심화) |
| `exam/` | 자격증 네 과목이 함께 쓰는 화면, 원고, PDF 만드는 도구 |
| `code/` | 코테 8주 일정표와 할 일 (`plan.js`가 계획) |
| `basic/` | 기초 상식 8과목 (`basic/README.md` 참고) |

## 여러 언어를 동시에 만들 때

- 언어마다 자기 폴더 안의 파일만 바꿉니다. 시작 파일은 `폴더/index.html`입니다.
- 위쪽 언어 탭은 `tabs.js`가 그립니다. 각 `index.html`의 `<body>` 바로 뒤에 넣습니다.
  `<script src="../tabs.js" data-lang="ja"></script>`
- 폴더에 `index.html`이 올라오면 탭과 첫 화면의 "준비 중" 표시는 저절로 사라집니다.
- 루트의 `index.html`, `tabs.js`는 공용입니다. 바꾸기 전에 `git pull`을 하고, 다른 언어의 폴더와 기록은 덮어쓰지 않습니다.
- 브라우저 저장 이름은 언어 코드로 시작합니다. 예: `fr20`, `ja-...`
- 스페인어 파일은 처음에 루트에 있다가 모두 `es/`로 옮겼습니다. 스페인어를 고칠 때는 `es/` 안에서 고칩니다.
- 모양은 루트의 `theme.css`가 모든 과목에 덮어씁니다. 과목 색은 `tabs.js`의 LANGS에서 정합니다. 기준은 중국어 페이지입니다.

## 모든 과목이 함께 지키는 화면 구성

- 첫 탭은 ‘오늘 공부’, 다음은 ‘강의’, ‘문제집’ 순서입니다. 언어는 이어서 ‘단어장’, ‘표현 찾기’를 두고, 그 과목에만 있는 탭은 뒤에 둡니다.
- ‘오늘 공부’ 화면은 `tabs.js`의 `LAN_START`로 그립니다. 과목마다 따로 만들지 않습니다.
- 옆 목차는 `LAN_SIDE`로 넣고 파트마다 `data-pt`를 답니다. 파트는 모두 닫힌 채 시작하고, 보고 있는 단원의 파트만 열립니다.
- 머리띠 문구: `오늘 할 분량은 …. N단원 중 M단원을 끝냈어요.`
- 자격증 개념 화면은 핵심 개념, 표로 정리, 코드로 보기, 외우기 순서입니다(`exam/app.js`의 `lesson`).

## 첫 화면의 ‘오늘 분량 받기’

- `today.js`가 진도를 읽고 PDF를 묶습니다. 과목별 진도 저장 이름도 여기에 있습니다. 저장 이름을 바꾸면 첫 화면이 진도를 못 읽습니다.
- `today-data.js`는 단원 이름과 PDF 쪽 번호 목록입니다. **단원이나 PDF 쪽수를 바꾸면 꼭 다시 만듭니다.**
  `python3 tools/build_today.py` (Playwright, pypdf, Chrome 필요. `CHROME`에 Chrome 경로)

## 자격증 과목 고치기

원고는 `exam/tools/` 아래 `info`, `fund`, `com`, `han`에 있습니다. 컴활 실습 문제의 수식이나 SQL을 고쳤으면 먼저 `python3 exam/tools/com/calc.py`로 답을 다시 계산합니다. 고친 뒤 차례로 실행합니다.

    python3 exam/tools/build_data.py
    CHROME=크롬경로 FONTS=node_modules/@fontsource python3 exam/tools/build_pdf.py info   # 또는 fund, com, han
    python3 tools/build_today.py
