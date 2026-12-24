# 네 언어 학습지

사이트 주소(GitHub Pages를 켠 뒤): https://chaehyun05.github.io/lan/

GitHub Pages 켜기: Settings → Pages → Source `Deploy from a branch`, Branch `main` / `(root)` → Save

프랑스어, 일본어, 중국어, 스페인어 학습지 사이트입니다.

| 폴더 | 언어 |
| --- | --- |
| `fr/` | 프랑스어 |
| `ja/` | 일본어 |
| `zh/` | 중국어 |
| `es/` | 스페인어 |
| `basic/` | 기초 상식 8과목 (`basic/README.md` 참고) |

## 여러 언어를 동시에 만들 때

- 언어마다 자기 폴더 안의 파일만 바꿉니다. 시작 파일은 `폴더/index.html`입니다.
- 위쪽 언어 탭은 `tabs.js`가 그립니다. 각 `index.html`의 `<body>` 바로 뒤에 넣습니다.
  `<script src="../tabs.js" data-lang="ja"></script>`
- 폴더에 `index.html`이 올라오면 탭과 첫 화면의 "준비 중" 표시는 저절로 사라집니다.
- 루트의 `index.html`, `tabs.js`는 공용입니다. 바꾸기 전에 `git pull`을 하고, 다른 언어의 폴더와 기록은 덮어쓰지 않습니다.
- 브라우저 저장 이름은 언어 코드로 시작합니다. 예: `fr20`, `ja-...`
- 스페인어 파일은 처음에 루트에 있다가 모두 `es/`로 옮겼습니다. 스페인어를 고칠 때는 `es/` 안에서 고칩니다.
