// 내용이 길면 글자를 조금 줄여 한 장에 맞춤
const EXFIT=f=>{f.style.zoom=1;let z=1.16;const p=f.parentElement,over=()=>{f.style.zoom=z;return f.scrollHeight>f.clientHeight+1||p.scrollHeight>p.clientHeight+1};f.style.flex='1 1 0';f.style.minHeight=0;while(over()&&z>.6)z-=.02;return z};
