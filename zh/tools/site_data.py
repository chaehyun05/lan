import json
from data import *; from abc_zh import *
W=json.load(open('map.json'))
def dr(z,k,x):
    a,kk=x.split("|"); q=item(z.replace("%",a),k.replace("%",kk)); q["w"]=a.replace(" ",""); q.pop("t"); q.pop("tp"); return q
HG.update({"dian":"디엔","huo":"훠"})
d=dict(N=120,L=L,WK=WEEKS,SG=SG,DR=[[[dr(z,k,x) for x in ws] for z,k,ws in w] for w in DR],PY={c:syl(c)[0] for c in "这吃是热再菜三见请谢饭服人肉女去喝车放"},INI=INI,FIN=FIN,RULE=RULE,MAP={k:v for k,v in W.items() if not k.startswith("a_") and k!="abc_end"})
s=json.dumps(d,ensure_ascii=False,separators=(",",":")).replace('{"n":','\n{"n":')
open('../js/data.js','w').write("// 학습 내용. tools/의 스크립트가 만듭니다.\nconst ZH="+s+";\n")
