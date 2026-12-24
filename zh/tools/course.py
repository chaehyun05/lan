"""chapters/*.txt 를 읽어 병음을 붙이고 ../js/course.js 를 만듭니다."""
import re,json,os,unicodedata
from data import OV,HG,TM,tone,plain
from pypinyin import pinyin,Style
from pypinyin.phrases_dict import phrases_dict as PD
H=os.path.dirname(os.path.abspath(__file__))
NEU="""朋友 péng you|学生 xué sheng|大学生 dà xué shēng|先生 xiān sheng|妈妈 mā ma|爸爸 bà ba|哥哥 gē ge|姐姐 jiě jie|弟弟 dì di|妹妹 mèi mei|爷爷 yé ye|奶奶 nǎi nai|老奶奶 lǎo nǎi nai|妻子 qī zi|儿子 ér zi|孩子 hái zi|桌子 zhuō zi|椅子 yǐ zi|裤子 kù zi|裙子 qún zi|帽子 mào zi|筷子 kuài zi|饺子 jiǎo zi|杯子 bēi zi|句子 jù zi|房子 fáng zi|箱子 xiāng zi|瓶子 píng zi|例子 lì zi|勺子 sháo zi|嗓子 sǎng zi|电子 diàn zǐ|他们 tā men|她们 tā men|它们 tā men|咱们 zán men|人们 rén men|女士们 nǚ shì men|先生们 xiān sheng men|什么时候 shén me shí hou|时候 shí hou|为什么 wèi shén me|怎么办 zěn me bàn|怎么来 zěn me lái|什么样 shén me yàng|这么 zhè me|那么 nà me|那里 nà li|里面 lǐ mian|外面 wài mian|上面 shàng mian|下面 xià mian|后面 hòu mian|对面 duì miàn|旁边 páng biān|东西 dōng xi|衣服 yī fu|洗衣服 xǐ yī fu|医生 yī shēng|知道 zhī dào|觉得 jué de|告诉 gào su|休息 xiū xi|休息休息 xiū xi xiū xi|休息室 xiū xi shì|便宜 pián yi|干净 gān jìng|干干净净 gān gān jìng jìng|凉快 liáng kuai|暖和 nuǎn huo|眼睛 yǎn jing|咳嗽 ké sou|丈夫 zhàng fu|故事 gù shi|消息 xiāo xi|聪明 cōng ming|热闹 rè nao|麻烦 má fan|收拾 shōu shi|清楚 qīng chu|部分 bù fen|月亮 yuè liang|太阳 tài yáng|钥匙 yào shi|关系 guān xi|没关系 méi guān xi|事情 shì qing|心意 xīn yì|态度 tài du|脾气 pí qi|力气 lì qi|客气 kè qi|太客气 tài kè qi|运气 yùn qi|天气 tiān qì|明白 míng bai|打扮 dǎ ban|商量 shāng liang|招呼 zhāo hu|打招呼 dǎ zhāo hu|功夫 gōng fu|豆腐 dòu fu|头发 tóu fa|困难 kùn nan|窗户 chuāng hu|父母 fù mǔ|味道 wèi dào|晚上 wǎn shang|今晚 jīn wǎn|早上 zǎo shang|看上去 kàn shang qu|起来 qǐ lái|看起来 kàn qǐ lái|听起来 tīng qǐ lái|下来 xià lái|出来 chū lái|下去 xià qù|进去 jìn qù|回去 huí qù|有点儿 yǒu diǎnr|一点儿 yì diǎnr|早点儿 zǎo diǎnr|晚点儿 wǎn diǎnr|快点儿 kuài diǎnr|便宜点儿 pián yi diǎnr|这儿 zhèr|那儿 nàr|哪儿 nǎr|女儿 nǚ ér|儿 er|一会儿 yí huìr|玩儿 wánr|好好儿 hǎo hāor|事儿 shìr|没事儿 méi shìr|聊天儿 liáo tiānr|聊聊天儿 liáo liao tiānr|画画儿 huà huàr|饭馆儿 fàn guǎnr|这家 zhè jiā|差点儿 chà diǎnr|正好 zhèng hǎo|听懂 tīng dǒng|看得见 kàn de jiàn|听得懂 tīng de dǒng|来得及 lái de jí|来不及 lái bu jí|买不起 mǎi bu qǐ|买得起 mǎi de qǐ|吃不下 chī bu xià|睡不着 shuì bu zháo|受不了 shòu bu liǎo|看不懂 kàn bu dǒng|离不开 lí bu kāi|找不到 zhǎo bu dào|找不着 zhǎo bu zháo|不见了 bú jiàn le|睡着 shuì zháo|睡着了 shuì zháo le|着急 zháo jí|别着急 bié zháo jí|不得不 bù dé bù|怪不得 guài bu de|说不定 shuō bu dìng|舍不得 shě bu de|取得 qǔ dé|获得 huò dé|得到 dé dào|得奖 dé jiǎng|长大 zhǎng dà|部长 bù zhǎng|司长 sī zhǎng|市长 shì zhǎng|增长 zēng zhǎng|成长 chéng zhǎng|银行 yín háng|自行车 zì xíng chē|行李 xíng li|行李箱 xíng li xiāng|音乐 yīn yuè|音乐会 yīn yuè huì|快乐 kuài lè|睡觉 shuì jiào|重要 zhòng yào|重要性 zhòng yào xìng|重复 chóng fù|重音 zhòng yīn|重点 zhòng diǎn|超重 chāo zhòng|教室 jiào shì|教学 jiào xué|教育 jiào yù|种 zhǒng|这种 zhè zhǒng|各种各样 gè zhǒng gè yàng|头发 tóu fa|出发 chū fā|发票 fā piào|分类 fēn lèi|分钟 fēn zhōng|分 fēn|好处 hǎo chù|坏处 huài chù|到处 dào chù|处理 chǔ lǐ|相信 xiāng xìn|互相 hù xiāng|照相 zhào xiàng|出差 chū chāi|差不多 chà bu duō|差 chà|放假 fàng jià|请假 qǐng jià|假 jiǎ|有空 yǒu kòng|空格 kòng gé|填空 tián kòng|空调 kōng tiáo|空气 kōng qì|调查 diào chá|数 shù|倒 dào|转接 zhuǎn jiē|几乎 jī hū|几 jǐ|茶几 chá jī|待 dài|干杯 gān bēi|能干 néng gàn|高兴 gāo xìng|兴趣 xìng qù|感兴趣 gǎn xìng qù|应该 yīng gāi|适应 shì yìng|反应 fǎn yìng|应聘 yìng pìn|供应 gōng yìng|应急预案 yìng jí yù àn|为了 wèi le|认为 rèn wéi|以为 yǐ wéi|成为 chéng wéi|因为 yīn wèi|为 wèi|更 gèng|当 dāng|当成 dàng chéng|当然 dāng rán|过 guò|还有 hái yǒu|还 hái|还书 huán shū|还给 huán gěi|薄 báo|弹 tán|都 dōu|首都 shǒu dū|首尔 Shǒu ěr|釜山 Fǔ shān|天安门 Tiān ān mén|汉语 Hàn yǔ|汉语水平考试 Hàn yǔ Shuǐ píng Kǎo shì|汉字 Hàn zì|日语 Rì yǔ|普通话 pǔ tōng huà|中国人 Zhōng guó rén|春节 Chūn jié|中秋节 Zhōng qiū jié|端午节 Duān wǔ jié|联合国 Lián hé guó|王明 Wáng Míng|王 Wáng|小王 Xiǎo Wáng|小李 Xiǎo Lǐ|小林 Xiǎo Lín|小张 Xiǎo Zhāng|李 Lǐ|陈 Chén|张主席 Zhāng zhǔ xí|王总 Wáng zǒng|金敏智 Jīn Mǐn zhì|敏智 Mǐn zhì|外交部 Wài jiāo bù|北京大学 Běi jīng Dà xué|上海话 Shàng hǎi huà|南方人 nán fāng rén|熟悉 shú xī|血 xuè|薄 báo|数据 shù jù|数量 shù liàng|人数 rén shù|打折 dǎ zhé|打 dǎ|折 zhé|场合 chǎng hé|现场 xiàn chǎng|市场 shì chǎng|便 biàn|方便 fāng biàn|不便 bú biàn|模拟考试 mó nǐ kǎo shì|旅行 lǚ xíng|流行 liú xíng|行程 xíng chéng|送行 sòng xíng|举行 jǔ xíng|不行 bù xíng|答应 dā ying|答案 dá àn|答复 dá fù|答题卡 dá tí kǎ|回答 huí dá|结婚 jié hūn|结束 jié shù|结果 jié guǒ|结尾 jié wěi|系 xì|联系 lián xì|别的 bié de|似的 shì de|目的 mù dì|的话 de huà|是的 shì de|女的 nǚ de|男的 nán de|种 zhǒng|没 méi|淹没 yān mò|冷静 lěng jìng|喝 hē|参加 cān jiā|曾经 céng jīng|增 zēng|只 zhǐ|一只 yì zhī|几只 jǐ zhī|放着 fàng zhe|站着 zhàn zhe|坐着 zuò zhe|挂着 guà zhe|着 zhe|着装 zhuó zhuāng|随着 suí zhe|笑着 xiào zhe|拿着 ná zhe|穿着 chuān zhe|开着 kāi zhe|下着 xià zhe|陪着 péi zhe|地 de|慢慢地 màn màn de|仔细地 zǐ xì de|努力地 nǔ lì de|认真地 rèn zhēn de|地方 dì fang|地点 dì diǎn|地图 dì tú|地球 dì qiú|当地 dāng dì|本地 běn dì|各地 gè dì|占地 zhàn dì|得 de|背 bèi|背单词 bèi dān cí|假如 jiǎ rú|难受 nán shòu|难 nán|朝 cháo|乐 lè|尽快 jǐn kuài|尽管 jǐn guǎn|晕倒 yūn dǎo|投影仪 tóu yǐng yí|禁止 jìn zhǐ|不禁 bù jīn|中 zhōng|看中 kàn zhòng|嘛 ma|呢 ne|吧 ba|啊 a|呀 ya|哇 wa|嗯 ǹg|哎呀 āi yā|吗 ma|们 men|了 le|的 de|个 ge|说服 shuō fú|挺 tǐng|塑料袋 sù liào dài|多亏 duō kuī|拿走 ná zǒu|盛情款待 shèng qíng kuǎn dài|吃素 chī sù|载 zài|下载 xià zài|作业 zuò yè|吃醋 chī cù|露 lù|暖 nuǎn|种 zhǒng|好吃 hǎo chī|爱好 ài hào|好像 hǎo xiàng|意思 yì si|有意思 yǒu yì si|不好意思 bù hǎo yì si|西红柿 xī hóng shì|糊 hú|怎么可能 zěn me kě néng|数字 shù zì|计划 jì huà|笔画 bǐ huà|长 cháng|多长 duō cháng|句号 jù hào|逗号 dòu hào|号 hào|称呼 chēng hu|合适 hé shì|宁可 nìng kě|薄弱 bó ruò|提供 tí gōng|累 lèi|积累 jī lěi|强调 qiáng diào|坚强 jiān qiáng|加强 jiā qiáng|勉强 miǎn qiǎng|好好儿谈谈 hǎo hāor tán tan|谈谈 tán tan|尝尝 cháng chang|试试 shì shi|看看 kàn kan|聊聊 liáo liao|等等 děng deng|问问 wèn wen|研究研究 yán jiū yán jiū|研究 yán jiū|学习学习 xué xí xué xí|散散步 sàn san bù|处 chù|一下 yí xià|收下 shōu xià|剩下 shèng xià|留下 liú xià|桌子上 zhuō zi shang|网上 wǎng shang|墙上 qiáng shang|街上 jiē shang|路上 lù shang|椅子上 yǐ zi shang|图片上 tú piàn shang|米饭上 mǐ fàn shang|晚上 wǎn shang|出租车上 chū zū chē shang|本子上 běn zi shang|家里 jiā li|包里 bāo li|手里 shǒu li|房间里 fáng jiān li|体育馆里 tǐ yù guǎn li|茶里 chá li|句子中 jù zi zhōng|会议室里 huì yì shì li|胡同里 hú tòng li|沙发 shā fā|体育馆 tǐ yù guǎn|暂时 zàn shí|究竟 jiū jìng|主意 zhǔ yi|热情 rè qíng|小气 xiǎo qi|大方 dà fang|马虎 mǎ hu|马马虎虎 mǎ mǎ hū hū|乱七八糟 luàn qī bā zāo|觉 jiào|场 chǎng|教 jiāo|请教 qǐng jiào|指教 zhǐ jiào|弄 nòng|弄洒 nòng sǎ|拍马屁 pāi mǎ pì|炒鱿鱼 chǎo yóu yú|碰钉子 pèng dīng zi|老板 lǎo bǎn|护士 hù shi|鸡蛋 jī dàn|牛仔 niú zǎi|模样 mú yàng|规模 guī mó|尊敬 zūn jìng|各位 gè wèi|哪位 nǎ wèi|这位 zhè wèi|位 wèi|脸色 liǎn sè|颜色 yán sè|亲戚 qīn qi|邻居 lín jū|年纪 nián jì|答 dá|家人 jiā rén|时刻 shí kè|认识 rèn shi|知识 zhī shi|共识 gòng shí|星星 xīng xing|开夜车 kāi yè chē|数学 shù xué|兄弟姐妹 xiōng dì jiě mèi|几点 jǐ diǎn|几位 jǐ wèi|厉害 lì hai|舒服 shū fu|不舒服 bù shū fu|喜欢 xǐ huan|漂亮 piào liang|名字 míng zi|肚子 dù zi|拉肚子 lā dù zi|豆子 dòu zi|位子 wèi zi|日子 rì zi|样子 yàng zi|看样子 kàn yàng zi|狗 gǒu|吉他 jí tā|弟 dì|卖完 mài wán|无线网 wú xiàn wǎng|川 chuān|答题 dá tí|笔记本 bǐ jì běn|餐巾 cān jīn|语气 yǔ qì|尾 wěi|生意 shēng yi|客人 kè ren|主人 zhǔ ren|大人 dà ren|工人 gōng ren|吃 chī|胖 pàng|姓 xìng|叫 jiào|教学经验 jiào xué jīng yàn|谁 shéi|金 Jīn|姓金 xìng Jīn|金司长 Jīn sī zhǎng|金部长 Jīn bù zhǎng|陈先生 Chén xiān sheng|王部长 Wáng bù zhǎng|李大使 Lǐ dà shǐ|王经理 Wáng jīng lǐ|李经理 Lǐ jīng lǐ|王老师 Wáng lǎo shī|李师傅 Lǐ shī fu|点儿 diǎnr|辣椒 là jiāo|香菜 xiāng cài|啤酒 pí jiǔ|火车站 huǒ chē zhàn|电影院 diàn yǐng yuàn|试衣间 shì yī jiān|领导人 lǐng dǎo rén|现代人 xiàn dài rén|年轻人 nián qīng rén|实在 shí zài|近日 jìn rì|贸易 mào yì|以外 yǐ wài|零下 líng xià|请问 qǐng wèn|感人 gǎn rén|说的话 shuō de huà|二号线 èr hào xiàn|十号线 shí hào xiàn|心里 xīn li|打电话 dǎ diàn huà|周日 zhōu rì|周六 zhōu liù|周五 zhōu wǔ|周三 zhōu sān|各位 gè wèi|再说 zài shuō|星期六 xīng qī liù|三分 sān fēn|汉语 Hàn yǔ|下次 xià cì|一样 yí yàng|有时候 yǒu shí hou|现金 xiàn jīn|奖学金 jiǎng xué jīn|女朋友 nǚ péng you|男朋友 nán péng you|希望 xī wàng|周年庆 zhōu nián qìng|选购 xuǎn gòu|实习 shí xí|事件 shì jiàn|订货量 dìng huò liàng|展览厅 zhǎn lǎn tīng|右手边 yòu shǒu biān|左手边 zuǒ shǒu biān|开幕 kāi mù|看着 kàn zhe|一句话 yí jù huà|他的话 tā de huà|公共汽车 gōng gòng qì chē|人工智能 rén gōng zhì néng|好处 hǎo chù|早睡早起 zǎo shuì zǎo qǐ|没想到 méi xiǎng dào|一切 yí qiè|此次 cǐ cì|本次 běn cì|本店 běn diàn|感到 gǎn dào|听到 tīng dào|来到 lái dào|找到 zhǎo dào|带来 dài lái|走进 zǒu jìn|大使馆 dà shǐ guǎn"""
W2={k:v.split() for k,v in OV.items()}
for x in NEU.split("|"):
    a,*b=x.split(" "); W2[a]=b
DIG=set("零一二三四五六七八九十百千万")
VOC=set(W2)
def load():
    C=[];cur=None
    for f in sorted(os.listdir(H+"/chapters")):
        if not f.startswith("p"): continue
        for ln in open(f"{H}/chapters/{f}",encoding="utf-8"):
            ln=ln.rstrip("\n")
            if not ln.strip(): continue
            k,r=ln[0],ln[2:]
            if k=="@":
                a=r.split("|"); cur=dict(id=("c"+a[0] if a[0].isdigit() else a[0]),t=a[1],g=a[2],G=[],D=[],W=[],Q=[]); 
                if len(a)>3: cur["part"]=int(a[3])
                C.append(cur)
            elif k=="G": t,d=r.split("|",1); cur["G"].append(dict(t=t,d=d,e=[]))
            elif k=="e": cur["G"][-1]["e"].append(tuple(r.split("|")))
            elif k=="d": cur["D"].append(tuple(r.split("|")))
            elif k=="r": cur["R"]=tuple(r.split("|"))
            elif k=="w": cur["W"]=[tuple(x.split("|")) for x in r.split(";")]
            elif k=="q":
                a=r.split("|"); assert len(a)==5,(cur["id"],r); cur["Q"].append(a)
            else: raise SystemExit("줄을 못 읽음: "+ln)
    return C
C=load()
for c in C:
    for z,_ in c["W"]: VOC.add(re.sub(r"\[.*?\]","",z))
BAD={"子上","的话说","家在","人在","不去","在一","个人","会说","我家","这一","就能","学好","一家","的人","有人","人能","不在","他在","和我","要去","去了","有一","是我","上有","不是","没有人","好多","人生","这样的","天下","下一","上一","大家好","你好吗","一个","两个","个月","不太","不想","不要","不能","不会","不用","不得","一年","一天","一次","一张","一本","一条","一起去","学到","地听","地看","地学","在家","走吧","谁的","很累","很快","过电影","把门","谁都","五分","到了","完了","大一","一份","一号","多长","这种","不周","几天","三天","有时","也有","的话说","都是","是在","到家","长得","一台","双打","都会","来得","我们的","好吧","他的","那天","中的","来的","好的话","上了","下了"}
def words(s):
    def fmm(t):
        o=[];i=0
        while i<len(t):
            for n in range(min(8,len(t)-i),0,-1):
                w=t[i:i+n]
                if n==1 or w in VOC or (w in PD and n<=4 and w not in BAD and w[0]!='不'): o.append(w); i+=n; break
        return o
    def bmm(t):
        o=[];i=len(t)
        while i>0:
            for n in range(min(8,i),0,-1):
                w=t[i-n:i]
                if n==1 or w in VOC or (w in PD and n<=4 and w not in BAD and w[0]!='不'): o.append(w); i-=n; break
        return o[::-1]
    a,b=fmm(s),bmm(s); sc=lambda x:(len(x),sum(len(w)==1 for w in x),-sum(w in VOC for w in x))
    return a if sc(a)<sc(b) else b
def sy(w,ann):
    if w in W2: r=list(W2[w])
    else:
        r=[x[0] for x in pinyin(w,style=Style.TONE)]
        if len(w)>1 and w not in PD:   # 큰 낱말은 작은 낱말로 나눠 읽기
            r=[];i=0
            while i<len(w):
                for n in range(min(len(w)-1,len(w)-i),0,-1):
                    u=w[i:i+n]
                    if u in W2: r+=W2[u];i+=n;break
                    if n==1 or u in PD: r+=[x[0] for x in pinyin(u,style=Style.TONE)];i+=n;break
    return r
PU={"，":",","。":".","！":"!","？":"?","、":",","：":":","；":";","“":"“","”":"”","……":"…","…":"…","（":"(","）":")"}
def tok(z):
    """-> [{z,s,p(뒤 부호),q(앞 부호)}]"""
    ann={}; out=""; 
    for m in re.finditer(r"(.)\[([^\]\d]+)\]|(.)",z):
        if m[1]: ann[len(out)]=m[2]; out+=m[1]
        else: out+=m[3]
    T=[];pos=0;pre=""
    for part in re.findall(r"[\u4e00-\u9fff]+|[^\u4e00-\u9fff]+",out):
        if re.match(r"[\u4e00-\u9fff]",part):
            for w in words(part):
                s=sy(w,ann); n=len(w)
                if len(s)==n:
                    for i in range(n):
                        if pos+i in ann: s[i]=ann[pos+i]
                T.append(dict(z=w,s=s,p="",q=pre)); pre=""; pos+=n
        else:
            if "“" in part: a,b=part.split("“",1); pre="“"+b; part=a
            if T: T[-1]["p"]+=part
            else: pre=part+pre
            pos+=len(part)+(1+len(pre) if pre.startswith("“") else 0)
    # 不, 一 의 소리 바꾸기
    F=[]
    for t in T:
        zs=list(t["z"])
        if len(t["s"])!=len(zs): zs=[None]*len(t["s"]); 
        if t["z"][0] in "一不" : zs[0]=t["z"][0]
        for i in range(len(t["s"])): F.append([t,i,zs[i],i==len(t["s"])-1 and t["p"]!=""])
    for j,(t,i,ch,stop) in enumerate(F):
        if ch not in ("一","不"): continue
        if t["z"] in W2 and t["z"]!=ch and ch=="不": continue
        nx=F[j+1] if j+1<len(F) and not stop else None; pv=F[j-1][2] if j and not (F[j-1][3]) else None
        nt=tone(nx[0]["s"][nx[1]]) if nx else 0
        if ch=="不":
            if nx and pv and pv==nx[2]: t["s"][i]="bu"
            else: t["s"][i]="bú" if nt==4 else "bù"
        else:
            if pv and pv==(nx and nx[2]) and pv not in DIG: t["s"][i]="yi"
            elif pv=="第" or (pv and pv in DIG) or not nx or nx[2] in DIG-{"百","千","万"} or nx[2] in ("月","号","楼","日","级") or t["z"]=="第一" : t["s"][i]="yī"
            else: t["s"][i]="yí" if (nt==4 or nx[2]=="个") else "yì"
    # 경험의 过 는 경성, 숫자는 붙여 쓰기
    for i,t in enumerate(T):
        if t["z"]=="过" and i and not T[i-1]["p"] and T[i-1]["z"] not in ("我","他","要","一起","不","没","才","就"): t["s"]=["guo"]
    R=[]
    for t in T:
        if R and ("十" in R[-1]["z"] or t["z"]=="十") and re.fullmatch("[二三四五六七八九十]+",R[-1]["z"]) and re.fullmatch("[一二三四五六七八九十]",t["z"]) and not R[-1]["p"]: R[-1]=dict(z=R[-1]["z"]+t["z"],s=R[-1]["s"]+t["s"],p=t["p"],q=R[-1]["q"])
        else: R.append(t)
    return R
SP={"你好","有意思","不好意思","好的","王明","金敏智","王总","张主席","北京大学","汉语水平考试","什么时候","为什么","怎么办","怎么来","什么样","洗衣服","打招呼","好好儿谈谈","兄弟姐妹","背单词","慢慢地","仔细地","努力地","认真地","不舒服"}
SPL={"有意思":[1],"不好意思":[1],"金敏智":[1],"什么时候":[2],"为什么":[1],"怎么办":[2],"怎么来":[2],"什么样":[2],"洗衣服":[1],"打招呼":[1],"张主席":[1],"北京大学":[2],"汉语水平考试":[2,4],"好好儿谈谈":[2],"兄弟姐妹":[2],"背单词":[1],"慢慢地":[2],"仔细地":[2],"努力地":[2],"认真地":[2],"不舒服":[1],"几点":[1],"几位":[1],"几只":[1],"多长":[1],"多大":[1],"打电话":[1],"说的话":[1,2],"姓金":[1],"不能不":[1,2],"二号线":[1],"十号线":[1],"金司长":[1],"金部长":[1],"陈先生":[1],"王部长":[1],"李大使":[1],"王经理":[1],"李经理":[1],"王老师":[1],"李师傅":[1],"太客气":[1],"这种":[1],"放着":[],"教学经验":[2],"一方面":[],"感兴趣":[1],"别着急":[1],"开夜车":[1],"休息休息":[2],"研究研究":[2],"学习学习":[2],"好处":[],"睡着了":[2],"不见了":[1],"超重":[],"一只":[1],"不行":[],"小王":[1],"小李":[1],"小林":[1],"小张":[1],"一句话":[1,2],"他的话":[1,2],"请多关照":[1,2],"初次见面":[2],"一路平安":[2],"合作愉快":[2],"盛情款待":[2],"人工智能":[2],"安全出口":[2],"公共汽车":[2],"时间管理":[2],"模拟考试":[2],"换句话说":[3],"百闻不如一见":[2,4],"一天比一天":[2,3],"随行人员":[2],"这家":[1],"这次":[1],"这位":[1],"早睡早起":[2],"此致敬礼":[2],"实话实说":[2],"说干就干":[1,2,3],"再也不":[2],"总的来说":[1,2],"应急预案":[2],"背单词":[1]}
def pw(t):
    w=""; cut=SPL.get(t["z"],[1] if t["z"] in SP else [])
    for k,s in enumerate(t["s"]):
        if k in cut: w+=" "
        elif k and plain(s)[:1] in "aeo" and s!="er": w+="’"
        w+=s
    return w
def pyt(T,cap=True):
    o=[]
    for t in T:
        o.append(t["q"]+pw(t)+"".join(PU.get(c,c) for c in t["p"]))
    x=" ".join(o); x=re.sub(r"\s+([,.!?:;”])",r"\1",x)
    if cap and re.search(r"[.!?:]",x): x=re.sub(r"(^|[.!?:]”? |“)(\w)",lambda m:m[1]+m[2].upper(),x)
    return x
# 한글 발음 (PART 1~3 보조용)
INI2={"":("ㅇ",""),"b":"ㅂ","p":"ㅍ","m":"ㅁ","f":"ㅍ","d":"ㄷ","t":"ㅌ","n":"ㄴ","l":"ㄹ","g":"ㄱ","k":"ㅋ","h":"ㅎ","j":"ㅈ","q":"ㅊ","x":"ㅅ","zh":"ㅈ","ch":"ㅊ","sh":"ㅅ","r":"ㄹ","z":"ㅉ","c":"ㅊ","s":"ㅆ"}
FINH=dict(a="아",o="오",e="어",i="이",u="우",v="위",ai="아이",ei="에이",ao="아오",ou="어우",an="안",en="언",ang="앙",eng="엉",ong="옹",ia="이아",ie="이에",iao="이아오",iu="이우",ian="이엔",iang="이앙",ing="잉",iong="이옹",ua="우아",uo="우어",uai="우아이",ui="우이",uan="우안",un="운",uang="우앙",ue="위에",ve="위에",van="위안",vn="윈")
FINH["in"]="인"
CHO="ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ"
YW=dict(ya="야",yo="요",ye="예",yi="이",yu="위",yao="야오",you="요우",yan="옌",yin="인",yang="양",ying="잉",yong="용",yue="위에",yuan="위엔",yun="윈",wu="우",wa="와",wo="워",wai="와이",wei="웨이",wan="완",wen="원",wang="왕",weng="웡",er="얼",ng="응")
def h1(s):
    if s=="ǹg": return "응"
    p=plain(s).replace("’","")
    if p in HG: return HG[p]
    if p in YW: return YW[p]
    r=""
    if p.endswith("r") and p not in("er",) and len(p)>2: p=p[:-1]; r="ㄹ"
    if p in HG and r: b=HG[p]
    elif p in YW: b=YW[p]
    else:
        m=re.match(r"(zh|ch|sh|[bpmfdtnlgkhjqxrzcs]?)(.*)",p); i,f=m[1],m[2]
        if i in("j","q","x") and f in("u","ue","uan","un"): f="v"+f[1:]
        if i in("zh","ch","sh","r","z","c","s") and f=="i": f="_"
        b="으" if f=="_" else FINH[f]
        if i:
            c=ord(b[0])-0xAC00; b=chr(0xAC00+CHO.index(INI2[i])*588+c%588)+b[1:]
    if r:
        c=ord(b[-1])-0xAC00
        if c%28==0 or c%28==4: b=b[:-1]+chr(0xAC00+c-c%28+8)
    return b
def hgt(T): return " ".join("".join(h1(s) for s in t["s"])+"".join(PU.get(c,c) for c in t["p"]) for t in T)
def item(z,k,h=False,toks=True):
    T=tok(z); o=dict(z=re.sub(r"\[[^\]\d]+\]","",z),p=pyt(T),k=k)
    if h: o["h"]=hgt(T)
    if toks: o["t"]=[t["q"]+t["z"]+t["p"] for t in T]; o["tp"]=[pw(t) for t in T]
    return o
PARTS=[("기초와 발음","입문",1,5),("기초 문장과 필수 문법","HSK 1급",6,14),("일상생활과 기초 회화","HSK 1~2급",15,24),("기초 문법 확장","HSK 2급",25,33),("중급 회화와 문법","HSK 3급",34,42),("중급 어휘와 의사소통","HSK 3~4급",43,51),("의전·외교·비즈니스","전문 과정",52,60),("4급 어휘·독해·청취","HSK 4급",61,68),("4급 쓰기와 문장 구성","HSK 4급",69,73),("4급 시험 대비","HSK 4급",74,79)]
def build():
    out=[]
    for c in C:
        n=int(c["id"][1:]) if c["id"][0]=="c" else 0
        pt=c.get("part") or next(i+1 for i,p in enumerate(PARTS) if p[2]<=n<=p[3]); h=pt<=3
        o=dict(id=c["id"],n=n,pt=pt,t=c["t"],g=c["g"])
        o["G"]=[dict(t=g["t"],d=g["d"],e=[item(z,k,h) for z,k in g["e"]]) for g in c["G"]]
        if c["D"]: o["D"]=[dict(item(z,k,h,False),a=a) for a,z,k in c["D"]]
        if c.get("R"): o["R"]=item(*c["R"],False,False)
        o["W"]=[item(z,k,h,False) for z,k in c["W"]]; o["Q"]=c["Q"]; out.append(o)
    main=[o for o in out if o["n"]]; sup=[o for o in out if not o["n"]]; seq=[]
    for i in range(1,11): seq+=[o for o in main if o["pt"]==i]+[o for o in sup if o["pt"]==i]
    return seq
def mock():
    M=dict(L=[],M=[],C=[],R=[],S=[],W=[])
    for ln in open(H+"/chapters/mock.txt",encoding="utf-8"):
        a=ln.rstrip("\n").split("|"); k=a[0]
        qs=lambda r:[dict(q=r[i],o=r[i+1:i+5]) for i in range(0,len(r),5)]
        if k in("L","M","R"): assert (len(a)-2)%5==0,a[1]; M[k].append(dict(x=a[1].split("//") if k=="L" else a[1],q=qs(a[2:])))
        elif k=="C": M["C"].append(dict(o=a[1].split(","),q=[]))
        elif k=="F": assert a[2] in M["C"][-1]["o"]; M["C"][-1]["q"].append(a[1:])
        elif k=="S": n=a[1].count("["); M["S"].append(dict(x=a[1],o=a[2:],n=n))
        elif k=="W": M["W"].append(a[1:])
        elif k=="Z": M["Z"]=a[1:]
    n=len(M["L"])+sum(len(x["q"]) for x in M["M"]),sum(len(x["q"]) for x in M["C"])+sum(len(x["q"]) for x in M["R"])+sum(x["n"] for x in M["S"]),len(M["W"])+1
    assert n==(32,32,6),n
    return M
if __name__=="__main__":
    S=build(); d=dict(P=[dict(t=a,l=b) for a,b,_,_ in PARTS],C=S,M=mock())
    s=json.dumps(d,ensure_ascii=False,separators=(",",":")).replace('{"id":','\n{"id":')
    open(H+"/../js/course.js","w").write("// tools/course.py 가 만듭니다. 내용은 tools/chapters/ 에서 고치세요.\nconst COURSE="+s+";\n")
    ws=[w["z"] for c in S for w in c["W"]]; print(len(S),"장, 단어",len(ws),"(겹침 빼고",len(set(ws)),"), 문제",sum(len(c["Q"]) for c in S),"예문",sum(len(g["e"]) for c in S for g in c["G"]),len(s))
