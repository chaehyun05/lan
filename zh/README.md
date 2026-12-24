# 여행 중국어 한 장씩

완전 초보용 20일 중국어 학습지(HSK 4급으로 가는 1권)입니다. `index.html`이 시작 파일입니다.

- `js/data.js` 학습 내용, `js/app.js` 화면 동작, `css/site.css` 모양
- `pdf/` 전체 문제집, 날짜별(앞장, 뒷장, 정답), 주간 시험, 병음표, 단어장, 회화 카드
- `pages/` 문제집 탭에 보이는 쪽 그림
- 브라우저 저장 이름: `zh-sheet-v1`

## 내용을 고칠 때

문장과 단어는 `tools/data.py`, 병음표는 `tools/abc_zh.py`에 있습니다. `tools/`에서 실행합니다.

```
pip install pypinyin playwright && playwright install chromium
npm i lxgw-wenkai-webfont@1.7.0 @fontsource/jua @fontsource/andika @fontsource/ibm-plex-sans-kr
python3 book.py && python3 pdf.py && python3 site_data.py
```

쪽 그림은 `pdf/chinese-full.pdf`를 100dpi로 바꿔 `pages/01.webp`부터 저장합니다.
