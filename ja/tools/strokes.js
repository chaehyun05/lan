const fs=require('fs'),cp=require('child_process');const {R}=require('../data.js');
const root=fs.existsSync('kv/kanji')?'kv/kanji':'kv/main';
const o={};for(const c of [...Object.keys(R),...'ゃゅょっー']){const f=root+'/'+c.codePointAt(0).toString(16).padStart(5,'0')+'.svg';if(!fs.existsSync(f)){console.log('miss',c);continue}
const s=fs.readFileSync(f,'utf8');o[c]=[[...s.matchAll(/<path[^>]* d="([^"]+)"/g)].map(m=>m[1]),[...s.matchAll(/matrix\(1 0 0 1 ([\d.-]+) ([\d.-]+)\)/g)].map(m=>[+m[1],+m[2]])]}
fs.writeFileSync('../strokes.js','// 획순 데이터: KanjiVG (c) Ulrich Apel, CC BY-SA 3.0, https://kanjivg.tagaini.net (필요한 글자만 골라 형식을 바꿈)\nconst STROKES='+JSON.stringify(o)+';\nif(typeof module!=="undefined")module.exports=STROKES;\n');console.log(Object.keys(o).length,JSON.stringify(o).length)
