// 표현: [프랑스어([ ]는 빈칸 문제로 가리는 말), 한글 발음, 뜻]
// 대화: ['A' 상대 | 'B' 나, 프랑스어([ ]는 빈칸), 뜻]
// 상황: [상황, 정답]
const STAGES = [
  { k: 'A', name: '인사와 소리', color: '#0b62b8' },
  { k: 'B', name: '카페와 식당', color: '#d6293e' },
  { k: 'C', name: '이동·숙소·쇼핑', color: '#0f7f6c' },
  { k: 'D', name: '대화 이어가기', color: '#8a4a9e' }
];
const DAYS = [
  { d: 1, s: 0, t: '첫인사', goal: '가게에 들어갈 때와 나올 때 인사할 수 있어요.',
    tip: '프랑스에서는 가게에 들어가면 먼저 Bonjour라고 인사해요. 주문이나 질문은 그다음이에요. 인사 하나로 상대의 태도가 달라져요.',
    items: [
      ['[Bonjour] !', '봉쥬흐', '안녕하세요 (낮)'],
      ['[Bonsoir] !', '봉쑤아흐', '안녕하세요 (저녁)'],
      ['[Salut] !', '쌀뤼', '안녕 (친한 사이)'],
      ['Au [revoir] !', '오 흐부아흐', '안녕히 계세요'],
      ['[Merci] !', '메흐씨', '감사합니다'],
      ["S'il vous [plaît].", '씰 부 쁠레', '부탁합니다 (영어의 please)']],
    talk: [
      ['A', 'Bonjour !', '안녕하세요!'],
      ['B', '[Bonjour] !', '안녕하세요!'],
      ['A', 'Voilà.', '여기 있습니다.'],
      ['B', '[Merci] !', '감사합니다!'],
      ['A', 'Au revoir !', '안녕히 가세요!'],
      ['B', 'Au [revoir] !', '안녕히 계세요!']],
    sit: [['오전에 빵집에 들어갔어요. 가장 먼저 할 말은?', 'Bonjour !'], ['저녁 8시, 식당에 들어가며 인사해요.', 'Bonsoir !'], ['물건을 받고 고마움을 전해요.', 'Merci !']] },

  { d: 2, s: 0, t: '글자 읽는 법', goal: '처음 보는 단어도 규칙대로 소리 낼 수 있어요.',
    tip: '단어 끝의 자음은 대개 읽지 않아요(vous는 부). eau·au는 오, ou는 우, oi는 우아, in은 앵, an·en은 앙, on은 옹으로 읽어요.',
    items: [
      ["l'[eau]", '로', '물 (eau = 오)'],
      ['[vous]', '부', '당신 (ou = 우)'],
      ['[moi]', '무아', '나 (oi = 우아)'],
      ['le [vin]', '르 뱅', '와인 (in = 앵)'],
      ['le [croissant]', '르 크후아쌍', '크루아상 (an = 앙)'],
      ['le [café]', '르 꺄페', '커피 (é = 에)']],
    talk: [
      ['A', 'Bonjour ! Un café ?', '안녕하세요! 커피 한 잔이요?'],
      ['B', "Un [café], s'il vous plaît.", '커피 한 잔 부탁합니다.'],
      ['A', 'Et un croissant ?', '크루아상도 하나요?'],
      ['B', "Et un [croissant], s'il vous plaît.", '크루아상도 하나 부탁합니다.'],
      ['A', 'Voilà !', '여기 있습니다!']],
    sit: [['메뉴판에서 “물”을 찾아 써 보세요.', "l'eau"], ['메뉴판에서 “와인”을 찾아 써 보세요.', 'le vin'], ['“나”를 가리키는 말을 써 보세요.', 'moi']] },

  { d: 3, s: 0, t: '네, 아니요, 실례합니다', goal: '대답하고, 말을 걸고, 사과할 수 있어요.',
    tip: '모르는 사람에게 말을 걸 때는 Excusez-moi, 사람들 사이를 지나갈 때나 살짝 부딪혔을 때는 Pardon이 편해요. 여자가 désolé를 쓸 때는 e를 붙이지만 소리는 같아요.',
    items: [
      ['[Oui].', '위', '네'],
      ['[Non].', '농', '아니요'],
      ['[Pardon].', '빠흐동', '실례합니다, 죄송합니다'],
      ['[Excusez]-moi.', '엑스뀌제 무아', '저기요, 실례합니다'],
      ['Je suis [désolé](e).', '쥬 쒸 데졸레', '죄송합니다, 유감입니다'],
      ['De [rien].', '드 히앵', '천만에요']],
    talk: [
      ['B', '[Excusez]-moi, le métro ?', '실례합니다, 지하철이요?'],
      ['A', "C'est là.", '저기예요.'],
      ['B', 'Là ?', '저기요?'],
      ['A', 'Oui, oui.', '네, 네.'],
      ['B', '[Merci] !', '감사합니다!'],
      ['A', 'De rien.', '천만에요.']],
    sit: [['지하철에서 내리려는데 앞에 사람이 있어요.', 'Pardon.'], ['직원을 부르고 싶어요.', 'Excusez-moi.'], ['상대가 고맙다고 했어요.', 'De rien.']] },

  { d: 4, s: 0, t: '나를 소개하기', goal: '이름과 국적을 말하고 영어가 되는지 물을 수 있어요.',
    tip: '남자는 coréen(꼬헤앵), 여자는 coréenne(꼬헤엔)이라고 해요. “~가 아니다”는 동사를 ne와 pas로 감싸요. Je ne parle pas처럼요.',
    items: [
      ["Je m'[appelle] Mina.", '쥬 마뻴 미나', '제 이름은 미나예요'],
      ['Je suis [coréen](ne).', '쥬 쒸 꼬헤앵 (여자는 꼬헤엔)', '저는 한국인이에요'],
      ['[Enchanté](e).', '앙샹떼', '만나서 반갑습니다'],
      ['Et [vous] ?', '에 부', '당신은요?'],
      ['Je ne parle pas [français].', '쥬 느 빠흘르 빠 프항쎄', '저는 프랑스어를 못해요'],
      ['Vous parlez [anglais] ?', '부 빠흘레 앙글레', '영어 하세요?']],
    talk: [
      ['A', "Bonjour, je m'appelle Paul.", '안녕하세요, 저는 폴이에요.'],
      ['B', "Je m'[appelle] Mina. Enchantée.", '저는 미나예요. 반갑습니다.'],
      ['A', 'Vous êtes japonaise ?', '일본인이세요?'],
      ['B', 'Non, je suis [coréenne].', '아니요, 한국인이에요.'],
      ['A', 'Vous parlez français ?', '프랑스어 하세요?'],
      ['B', 'Non, désolée. Vous parlez [anglais] ?', '아니요, 죄송해요. 영어 하세요?']],
    sit: [['상대가 이름을 말했어요. “반갑습니다”라고 해요.', 'Enchanté(e).'], ['대답한 뒤 “당신은요?” 하고 되물어요.', 'Et vous ?'], ['영어로 대화할 수 있는지 물어요.', 'Vous parlez anglais ?']] },

  { d: 5, s: 0, t: 'A단계 확인 시험', test: true, goal: '1~4일차에 배운 말을 안 보고 쓸 수 있어요.',
    role: '숙소 로비에서 다른 여행자를 만났어요. 인사하고, 이름과 국적을 말하고, 영어를 하는지 물어보세요.',
    talk: [
      ['A', 'Bonjour !', '안녕하세요!'],
      ['B', '[Bonjour] !', '안녕하세요!'],
      ['A', "Je m'appelle Léa. Et vous ?", '저는 레아예요. 당신은요?'],
      ['B', "Je m'[appelle] Mina.", '저는 미나예요.'],
      ['A', 'Enchantée !', '반가워요!'],
      ['B', '[Enchantée] ! Vous parlez [anglais] ?', '반가워요! 영어 하세요?'],
      ['A', 'Oui, un peu.', '네, 조금요.'],
      ['B', '[Merci] !', '고마워요!']] },

  { d: 6, s: 1, t: '숫자 1부터 10까지', goal: '개수를 말하고 가격을 알아들을 수 있어요.',
    tip: '가격은 숫자 뒤에 euros(외호)를 붙여요. 3유로는 trois euros. 숫자는 순서대로 외운 다음 거꾸로도 말해 보세요.',
    items: [
      ['[un], deux', '앵, 되', '1, 2'],
      ['[trois], quatre', '트후아, 꺄트흐', '3, 4'],
      ['[cinq], six', '쌩끄, 씨스', '5, 6'],
      ['[sept], huit', '쎄뜨, 위뜨', '7, 8'],
      ['[neuf], dix', '뇌프, 디스', '9, 10'],
      ['[Combien] ?', '꽁비앵', '얼마나? 몇 개?']],
    talk: [
      ['B', 'Bonjour, un croissant.', '안녕하세요, 크루아상이요.'],
      ['A', 'Combien ?', '몇 개요?'],
      ['B', "[Deux], s'il vous plaît.", '두 개 부탁합니다.'],
      ['A', 'Trois euros.', '3유로입니다.'],
      ['B', '[Trois] euros. Voilà.', '3유로요. 여기요.'],
      ['A', 'Merci !', '감사합니다!']],
    sit: [['크루아상 4개가 필요해요. 숫자를 써요.', 'quatre'], ['일행이 5명이에요. 숫자를 써요.', 'cinq'], ['가격이 10유로래요. 숫자를 써요.', 'dix']] },

  { d: 7, s: 1, t: '카페에서 주문하기', goal: '커피와 빵을 주문하고 값을 물을 수 있어요.',
    tip: 'un café만 말하면 에스프레소가 나와요. 우유가 든 커피는 un café crème(앵 꺄페 크헴), 연한 커피는 un café allongé(앵 꺄페 알롱제)예요.',
    items: [
      ['Je [voudrais] un café.', '쥬 부드헤 앵 꺄페', '커피 한 잔 주세요'],
      ["Un [croissant], s'il vous plaît.", '앵 크후아쌍 씰 부 쁠레', '크루아상 하나 주세요'],
      ["C'est [combien] ?", '쎄 꽁비앵', '얼마예요?'],
      ['Sur [place].', '쒸흐 쁠라스', '여기서 먹을게요'],
      ['À [emporter].', '아 앙뽀흐떼', '가져갈게요'],
      ["C'est [tout].", '쎄 뚜', '그게 다예요']],
    talk: [
      ['A', 'Bonjour ! Vous désirez ?', '안녕하세요! 뭘 드릴까요?'],
      ['B', 'Je [voudrais] un café et un croissant.', '커피 한 잔과 크루아상 하나 주세요.'],
      ['A', 'Sur place ou à emporter ?', '드시고 가세요, 가져가세요?'],
      ['B', 'À [emporter].', '가져갈게요.'],
      ['A', 'Et avec ceci ?', '더 필요한 건요?'],
      ['B', "C'est [tout], merci.", '그게 다예요, 감사합니다.']],
    sit: [['커피를 다 고르고 값을 물어요.', "C'est combien ?"], ['매장에서 마시고 싶어요.', 'Sur place.'], ['더 주문할 게 없어요.', "C'est tout."]] },

  { d: 8, s: 1, t: '식당에 들어가서', goal: '자리를 잡고, 추천을 받아 주문할 수 있어요.',
    tip: 'la carte가 우리가 아는 메뉴판이고, le menu는 코스 세트예요. 물은 une carafe d’eau라고 하면 무료 수돗물을 병에 담아 줘요.',
    items: [
      ["Une [table] pour deux, s'il vous plaît.", '윈 따블 뿌흐 되 씰 부 쁠레', '두 명 자리 부탁합니다'],
      ["J'ai une [réservation].", '줴 윈 헤제흐바씨옹', '예약했어요'],
      ["La [carte], s'il vous plaît.", '라 꺄흐뜨 씰 부 쁠레', '메뉴판 주세요'],
      ["Une [carafe] d'eau, s'il vous plaît.", '윈 꺄하프 도 씰 부 쁠레', '(무료) 물 한 병 주세요'],
      ["Qu'est-ce que vous [recommandez] ?", '께스 끄 부 흐꼬망데', '무엇을 추천하세요?'],
      ['Je vais [prendre] le plat du jour.', '쥬 베 프항드흐 르 쁠라 뒤 쥬흐', '오늘의 요리로 할게요']],
    talk: [
      ['A', 'Bonsoir ! Vous êtes combien ?', '안녕하세요! 몇 분이세요?'],
      ['B', "Une [table] pour deux, s'il vous plaît.", '두 명 자리 부탁합니다.'],
      ['A', 'Vous avez choisi ?', '고르셨어요?'],
      ['B', "Qu'est-ce que vous [recommandez] ?", '무엇을 추천하세요?'],
      ['A', 'Le plat du jour, le poulet rôti.', '오늘의 요리, 로스트 치킨이요.'],
      ['B', 'Je vais [prendre] le plat du jour.', '오늘의 요리로 할게요.']],
    sit: [['예약하고 온 식당이에요.', "J'ai une réservation."], ['메뉴판을 부탁해요.', "La carte, s'il vous plaît."], ['무료 물을 부탁해요.', "Une carafe d'eau, s'il vous plaît."]] },

  { d: 9, s: 1, t: '먹고 계산하기', goal: '맛을 칭찬하고, 못 먹는 것을 알리고, 계산할 수 있어요.',
    tip: '계산은 보통 자리에서 해요. 직원과 눈을 맞추고 L’addition을 부탁하세요. 봉사료는 값에 들어 있어 팁은 의무가 아니에요. 심한 알레르기가 있다면 말로만 하지 말고 글로 적은 카드도 준비하세요.',
    items: [
      ["L'[addition], s'il vous plaît.", '라디씨옹 씰 부 쁠레', '계산서 주세요'],
      ["C'est très [bon] !", '쎄 트헤 봉', '아주 맛있어요!'],
      ['Je suis [allergique] aux crevettes.', '쥬 쒸 잘레흐지끄 오 크흐베뜨', '저는 새우 알레르기가 있어요'],
      ["[Sans] porc, s'il vous plaît.", '쌍 뽀흐 씰 부 쁠레', '돼지고기 빼 주세요'],
      ["Par [carte], s'il vous plaît.", '빠흐 꺄흐뜨 씰 부 쁠레', '카드로 할게요'],
      ['Où sont les [toilettes] ?', '우 쏭 레 뚜알레뜨', '화장실이 어디예요?']],
    talk: [
      ['A', "C'est bon ?", '맛있으세요?'],
      ['B', "Oui, c'est très [bon] !", '네, 아주 맛있어요!'],
      ['A', 'Un dessert ?', '디저트 드릴까요?'],
      ['B', "Non merci. L'[addition], s'il vous plaît.", '괜찮아요. 계산서 주세요.'],
      ['A', 'Vous payez comment ?', '어떻게 계산하시겠어요?'],
      ['B', "Par [carte], s'il vous plaît.", '카드로 할게요.']],
    sit: [['화장실을 찾아요.', 'Où sont les toilettes ?'], ['새우를 먹으면 안 돼요.', 'Je suis allergique aux crevettes.'], ['다 먹었어요. 계산서를 부탁해요.', "L'addition, s'il vous plaît."]] },

  { d: 10, s: 1, t: 'B단계 확인 시험', test: true, goal: '6~9일차에 배운 말로 식사 한 끼를 끝까지 해낼 수 있어요.',
    role: '저녁 식당이에요. 두 명 자리를 부탁하고, 추천을 받아 주문하고, 카드로 계산하고 나오세요.',
    talk: [
      ['A', 'Bonsoir, vous avez une réservation ?', '안녕하세요, 예약하셨나요?'],
      ['B', "Non. Une [table] pour deux, s'il vous plaît.", '아니요. 두 명 자리 부탁합니다.'],
      ['A', 'Voilà la carte.', '메뉴판 여기 있습니다.'],
      ['B', "Qu'est-ce que vous [recommandez] ?", '무엇을 추천하세요?'],
      ['A', 'Le plat du jour.', '오늘의 요리요.'],
      ['B', "D'accord. Et une [carafe] d'eau.", '좋아요. 물 한 병도요.'],
      ['A', 'Tout va bien ?', '괜찮으세요?'],
      ['B', "Très bon ! L'[addition], s'il vous plaît.", '아주 맛있어요! 계산서 주세요.']] },

  { d: 11, s: 2, t: '길 묻기', goal: '장소를 묻고 방향을 알아들을 수 있어요.',
    tip: 'droite(드후아뜨)는 오른쪽, droit(드후아)는 똑바로예요. 끝의 뜨 소리가 들리면 오른쪽이에요. 헷갈리면 손으로 가리키며 확인하세요.',
    items: [
      ['Où est la [gare] ?', '우 에 라 갸흐', '기차역이 어디예요?'],
      ['À [gauche].', '아 고슈', '왼쪽으로'],
      ['À [droite].', '아 드후아뜨', '오른쪽으로'],
      ['Tout [droit].', '뚜 드후아', '똑바로'],
      ["C'est [loin] ?", '쎄 루앵', '멀어요?'],
      ['Je [cherche] le métro.', '쥬 셰흐슈 르 메트호', '지하철을 찾고 있어요']],
    talk: [
      ['B', 'Excusez-moi, je [cherche] la gare.', '실례합니다, 기차역을 찾고 있어요.'],
      ['A', 'Tout droit, puis à gauche.', '똑바로, 그다음 왼쪽이요.'],
      ['B', 'À [gauche]. D’accord. C’est [loin] ?', '왼쪽이요. 알겠어요. 멀어요?'],
      ['A', 'Non, cinq minutes à pied.', '아니요, 걸어서 5분이요.'],
      ['B', '[Merci] beaucoup !', '정말 감사합니다!']],
    sit: [['기차역 위치를 물어요.', 'Où est la gare ?'], ['걸어갈 만한 거리인지 물어요.', "C'est loin ?"], ['택시 기사에게 “오른쪽으로”라고 해요.', 'À droite.']] },

  { d: 12, s: 2, t: '표 사고 기차 타기', goal: '표를 사고 시간과 승강장을 확인할 수 있어요.',
    tip: '큰 역에서는 승강장 번호가 보통 출발 직전에야 전광판에 떠요. 번호가 안 보여도 놀라지 말고 전광판 앞에서 기다리세요. voie(부아)도 승강장을 뜻해요.',
    items: [
      ["Un [billet] pour Lyon, s'il vous plaît.", '앵 비예 뿌흐 리옹 씰 부 쁠레', '리옹 가는 표 한 장 주세요'],
      ['Un aller-[retour].', '앵 날레 흐뚜흐', '왕복이요'],
      ['À quelle [heure] part le train ?', '아 껠 뢰흐 빠흐 르 트행', '기차가 몇 시에 출발해요?'],
      ["C'est quel [quai] ?", '쎄 껠 께', '몇 번 승강장이에요?'],
      ["C'est [direct] ?", '쎄 디헥뜨', '직행이에요?'],
      ["À cette [adresse], s'il vous plaît.", '아 쎄 따드헤스 씰 부 쁠레', '이 주소로 가 주세요 (택시)']],
    talk: [
      ['B', "Un [billet] pour Lyon, s'il vous plaît.", '리옹 가는 표 한 장 주세요.'],
      ['A', 'Aller simple ou aller-retour ?', '편도요, 왕복이요?'],
      ['B', 'Un aller-[retour]. C’est direct ?', '왕복이요. 직행이에요?'],
      ['A', 'Oui, c’est direct.', '네, 직행이에요.'],
      ['B', 'À quelle [heure] part le train ?', '기차가 몇 시에 출발해요?'],
      ['A', 'À dix heures.', '10시요.']],
    sit: [['승강장 번호를 물어요.', "C'est quel quai ?"], ['갈아타지 않아도 되는지 물어요.', "C'est direct ?"], ['택시에서 주소를 보여 주며 말해요.', "À cette adresse, s'il vous plaît."]] },

  { d: 13, s: 2, t: '숙소에서', goal: '체크인하고 불편한 점을 말할 수 있어요.',
    tip: '프랑스의 1층은 rez-de-chaussée(헤 드 쇼쎄, 0층)이고, premier étage(프흐미에 헤따쥬)는 우리의 2층이에요. 승강기 단추 0번이 로비 층이에요.',
    items: [
      ["J'ai réservé une [chambre].", '줴 헤제흐베 윈 샹브흐', '방을 예약했어요'],
      ['Au [nom] de Kim.', '오 농 드 낌', '김이라는 이름으로요'],
      ['Voici mon [passeport].', '부아씨 몽 빠스뽀흐', '여기 제 여권이에요'],
      ['À quelle heure est le petit-[déjeuner] ?', '아 껠 뢰흐 에 르 쁘띠 데죄네', '아침 식사는 몇 시예요?'],
      ['Le wifi ne [marche] pas.', '르 위피 느 마흐슈 빠', '와이파이가 안 돼요'],
      ['Je peux laisser mes [bagages] ?', '쥬 쁘 레쎄 메 바갸쥬', '짐을 맡겨도 될까요?']],
    talk: [
      ['A', 'Bonjour, vous avez réservé ?', '안녕하세요, 예약하셨어요?'],
      ['B', 'Oui, au [nom] de Kim.', '네, 김이라는 이름으로요.'],
      ['A', 'Votre passeport, s’il vous plaît.', '여권 부탁합니다.'],
      ['B', 'Voici mon [passeport].', '여기 제 여권이에요.'],
      ['A', 'Chambre huit. Voilà la clé.', '8호실입니다. 열쇠 여기요.'],
      ['B', 'À quelle heure est le petit-[déjeuner] ?', '아침 식사는 몇 시예요?']],
    sit: [['방에서 와이파이가 안 돼요.', 'Le wifi ne marche pas.'], ['체크아웃 뒤 짐을 맡기고 싶어요.', 'Je peux laisser mes bagages ?'], ['프런트에서 예약했다고 말해요.', "J'ai réservé une chambre."]] },

  { d: 14, s: 2, t: '쇼핑하기', goal: '둘러보고, 입어 보고, 살 수 있어요.',
    tip: '직원이 말을 걸면 Je regarde, merci로 부드럽게 사양할 수 있어요. plus(쁠뤼)는 “더”라는 뜻이라 뒤에 grand, petit만 바꾸면 돼요.',
    items: [
      ['Je [regarde], merci.', '쥬 흐갸흐드 메흐씨', '그냥 보는 거예요, 감사해요'],
      ['Je peux [essayer] ?', '쥬 쁘 에쎄이예', '입어 봐도 돼요?'],
      ["C'est trop [cher].", '쎄 트호 셰흐', '너무 비싸요'],
      ["Plus [grand], s'il vous plaît.", '쁠뤼 그항 씰 부 쁠레', '더 큰 걸로 주세요'],
      ["Plus [petit], s'il vous plaît.", '쁠뤼 쁘띠 씰 부 쁠레', '더 작은 걸로 주세요'],
      ['Je [prends] ça.', '쥬 프항 싸', '이걸로 할게요']],
    talk: [
      ['A', 'Bonjour, je peux vous aider ?', '안녕하세요, 도와드릴까요?'],
      ['B', 'Je [regarde], merci.', '그냥 보는 거예요, 감사해요.'],
      ['B', 'Excusez-moi, je peux [essayer] ?', '저기요, 입어 봐도 돼요?'],
      ['A', 'Bien sûr ! Ça va ?', '그럼요! 괜찮으세요?'],
      ['B', "Plus [grand], s'il vous plaît.", '더 큰 걸로 주세요.'],
      ['A', 'Voilà.', '여기 있습니다.'],
      ['B', 'Je [prends] ça !', '이걸로 할게요!']],
    sit: [['옷이 너무 커요.', "Plus petit, s'il vous plaît."], ['값이 부담스러워요.', "C'est trop cher."], ['사기로 했어요.', 'Je prends ça.']] },

  { d: 15, s: 2, t: 'C단계 확인 시험', test: true, goal: '11~14일차에 배운 말로 역에서 숙소까지 갈 수 있어요.',
    role: '리옹 역에 도착했어요. 지나가는 사람에게 숙소 가는 길을 묻고, 프런트에서 체크인하세요.',
    talk: [
      ['B', 'Excusez-moi, je [cherche] cette adresse.', '실례합니다, 이 주소를 찾고 있어요.'],
      ['A', 'Tout droit, puis à droite.', '똑바로, 그다음 오른쪽이요.'],
      ['B', "C'est [loin] ?", '멀어요?'],
      ['A', 'Non, dix minutes.', '아니요, 10분이요.'],
      ['B', "Bonjour, j'ai réservé une [chambre].", '안녕하세요, 방을 예약했어요.'],
      ['A', 'À quel nom ?', '어느 분 성함으로요?'],
      ['B', 'Au [nom] de Kim.', '김이라는 이름으로요.'],
      ['A', 'Bienvenue à Lyon !', '리옹에 오신 걸 환영합니다!']] },

  { d: 16, s: 3, t: '못 알아들었을 때', goal: '대화가 막혀도 다시 이어 갈 수 있어요.',
    tip: '초보에게 가장 중요한 날이에요. 상대가 빨리 말하면 영어로 바꾸기 전에 Plus lentement부터 말해 보세요. 숫자와 주소는 적어 달라고 하면 확실해요.',
    items: [
      ['Vous pouvez [répéter] ?', '부 뿌베 헤뻬떼', '다시 말해 주시겠어요?'],
      ["Plus [lentement], s'il vous plaît.", '쁠뤼 랑뜨망 씰 부 쁠레', '더 천천히 부탁합니다'],
      ['Je ne [comprends] pas.', '쥬 느 꽁프항 빠', '이해를 못 했어요'],
      ["Vous pouvez l'[écrire] ?", '부 뿌베 레크히흐', '적어 주시겠어요?'],
      ['Comment dit-on ça en [français] ?', '꼬망 디 똥 싸 앙 프항쎄', '이걸 프랑스어로 뭐라고 해요?'],
      ["D'[accord].", '다꼬흐', '알겠어요, 좋아요']],
    talk: [
      ['A', 'Prenez la ligne quatre.', '4호선을 타세요.'],
      ['B', 'Pardon ? Vous pouvez [répéter] ?', '네? 다시 말해 주시겠어요?'],
      ['A', 'La ligne quatre.', '4호선이요.'],
      ['B', "Plus [lentement], s'il vous plaît.", '더 천천히 부탁합니다.'],
      ['A', 'La… ligne… quatre.', '4… 호… 선.'],
      ['B', "D'[accord] ! Merci !", '알겠어요! 감사합니다!']],
    sit: [['물건을 가리키며 이름을 배우고 싶어요.', 'Comment dit-on ça en français ?'], ['주소를 말로만 들어 모르겠어요.', "Vous pouvez l'écrire ?"], ['무슨 말인지 모르겠다고 해요.', 'Je ne comprends pas.']] },

  { d: 17, s: 3, t: '가볍게 이야기 나누기', goal: '안부를 묻고 여행 이야기를 할 수 있어요.',
    tip: 'Ça va?는 “잘 지내요?”이면서 “괜찮아요?”도 돼요. 대답도 Ça va로 할 수 있어요. 대답 뒤에 Et vous?를 붙이면 대화가 이어져요.',
    items: [
      ['Comment ça [va] ?', '꼬망 싸 바', '어떻게 지내세요?'],
      ['Ça va [bien], merci.', '싸 바 비앵 메흐씨', '잘 지내요, 고마워요'],
      ["Vous venez d'[où] ?", '부 브네 두', '어디서 오셨어요?'],
      ['Je viens de [Corée].', '쥬 비앵 드 꼬헤', '한국에서 왔어요'],
      ['Je suis en [vacances].', '쥬 쒸 장 바깡스', '휴가 중이에요'],
      ["C'est [magnifique] !", '쎄 마니피끄', '정말 멋져요!']],
    talk: [
      ['A', 'Bonjour, comment ça va ?', '안녕하세요, 어떻게 지내세요?'],
      ['B', 'Ça va [bien], merci. Et vous ?', '잘 지내요, 고마워요. 당신은요?'],
      ['A', "Très bien. Vous venez d'où ?", '아주 좋아요. 어디서 오셨어요?'],
      ['B', 'Je viens de [Corée]. Je suis en [vacances].', '한국에서 왔어요. 휴가 중이에요.'],
      ['A', 'Vous aimez Paris ?', '파리 좋아하세요?'],
      ['B', "Oui, c'est [magnifique] !", '네, 정말 멋져요!']],
    sit: [['옆자리 사람에게 어디서 왔는지 물어요.', "Vous venez d'où ?"], ['일하러 왔냐는 질문에 휴가라고 답해요.', 'Je suis en vacances.'], ['에펠탑 앞에서 감탄해요.', "C'est magnifique !"]] },

  { d: 18, s: 3, t: '취향 말하고 부탁하기', goal: '좋아하는 것을 말하고 추천과 부탁을 할 수 있어요.',
    tip: '좋아하면 J’aime, 아니면 Je n’aime pas 뒤에 단어만 바꾸세요. le vin, le café, la musique처럼요. 헤어질 때 Bonne journée를 덧붙이면 훨씬 자연스러워요.',
    items: [
      ["J'aime la [cuisine] française.", '젬 라 뀌진 프항쎄즈', '프랑스 요리를 좋아해요'],
      ["Je n'aime pas le [fromage].", '쥬 넴 빠 르 프호마쥬', '치즈는 안 좋아해요'],
      ['Vous connaissez un bon [restaurant] ?', '부 꼬네쎄 앵 봉 헤스또항', '좋은 식당 아세요?'],
      ['Vous pouvez prendre une [photo] ?', '부 뿌베 프항드흐 윈 포또', '사진 찍어 주시겠어요?'],
      ['Avec [plaisir] !', '아베끄 쁠레지흐', '기꺼이요!'],
      ['Bonne [journée] !', '본 쥬흐네', '좋은 하루 보내세요!']],
    talk: [
      ['B', 'Excusez-moi, vous connaissez un bon [restaurant] ?', '실례합니다, 좋은 식당 아세요?'],
      ['A', 'Oui ! Vous aimez le fromage ?', '네! 치즈 좋아하세요?'],
      ['B', "Oui, j'aime la [cuisine] française.", '네, 프랑스 요리를 좋아해요.'],
      ['A', 'Alors, Chez Marie, à gauche.', '그럼 왼쪽에 “셰 마리”요.'],
      ['B', 'Merci ! Bonne [journée] !', '고마워요! 좋은 하루 보내세요!'],
      ['A', 'Bonne journée !', '좋은 하루 보내세요!']],
    sit: [['사진을 찍어 달라고 부탁해요.', 'Vous pouvez prendre une photo ?'], ['치즈는 싫다고 말해요.', "Je n'aime pas le fromage."], ['같이 한잔하자는 말에 기꺼이 응해요.', 'Avec plaisir !']] },

  { d: 19, s: 3, t: '도움이 필요할 때', goal: '아프거나 물건을 잃어버렸을 때 도움을 청할 수 있어요.',
    tip: '유럽 어디서나 긴급 전화는 112예요. 프랑스에는 의료 15, 경찰 17, 소방 18도 있어요. 약국은 초록 십자가 간판을 찾고 pharmacie(파흐마씨)라고 물으세요.',
    items: [
      ['Au [secours] !', '오 스꾸흐', '도와주세요! (위급할 때)'],
      ["J'ai besoin d'[aide].", '줴 브주앵 데드', '도움이 필요해요'],
      ["J'ai [mal] au ventre.", '줴 말 오 방트흐', '배가 아파요'],
      ["J'ai [perdu] mon passeport.", '줴 뻬흐뒤 몽 빠스뽀흐', '여권을 잃어버렸어요'],
      ["On m'a [volé] mon téléphone.", '옹 마 볼레 몽 뗄레폰', '휴대폰을 도둑맞았어요'],
      ['Appelez la [police] !', '아쁠레 라 뽈리스', '경찰을 불러 주세요!']],
    talk: [
      ['B', "Excusez-moi, j'ai besoin d'[aide].", '실례합니다, 도움이 필요해요.'],
      ['A', 'Qu’est-ce qui se passe ?', '무슨 일이에요?'],
      ['B', "J'ai [perdu] mon passeport.", '여권을 잃어버렸어요.'],
      ['A', 'Où ? Dans le métro ?', '어디서요? 지하철에서요?'],
      ['B', "Oui. Où est la [police], s'il vous plaît ?", '네. 경찰서가 어디예요?'],
      ['A', 'Venez avec moi.', '저와 같이 가요.']],
    sit: [['약국에서 배가 아프다고 말해요.', "J'ai mal au ventre."], ['휴대폰을 도둑맞았어요.', "On m'a volé mon téléphone."], ['아주 위급해서 크게 외쳐요.', 'Au secours !']] },

  { d: 20, s: 3, t: '졸업 시험', test: true, goal: '20일 동안 배운 말로 하루 여행을 해낼 수 있어요.',
    role: '파리 카페에서 옆자리 사람이 말을 걸었어요. 못 알아들으면 되묻고, 어디서 왔는지 말하고, 좋은 식당을 물은 뒤 인사하고 헤어지세요.',
    talk: [
      ['A', "Vous venez d'où ?", '어디서 오셨어요?'],
      ['B', 'Pardon, vous pouvez [répéter] ?', '죄송해요, 다시 말해 주시겠어요?'],
      ['A', "Vous… venez… d'où ?", '어디서… 오셨어요?'],
      ['B', 'Ah ! Je viens de [Corée].', '아! 한국에서 왔어요.'],
      ['A', 'Super ! Vous aimez Paris ?', '멋지네요! 파리 좋아하세요?'],
      ['B', "Oui, c'est [magnifique] ! Vous connaissez un bon restaurant ?", '네, 정말 멋져요! 좋은 식당 아세요?'],
      ['A', 'Oui, à gauche, Chez Marie.', '네, 왼쪽에 “셰 마리”요.'],
      ['B', 'Merci ! Bonne [journée] !', '고마워요! 좋은 하루 보내세요!']] }
];
const SOUNDS = [
  ['eau, au', '오', 'eau 오 (물)'], ['ou', '우', 'vous 부 (당신)'], ['oi', '우아', 'moi 무아 (나)'],
  ['an, en', '앙', 'croissant 크후아쌍'], ['in, ain', '앵', 'vin 뱅 (와인)'], ['on', '옹', 'non 농 (아니요)'],
  ['é, er, ez', '에', 'café 꺄페 (커피)'], ['è, ê, ai', '에 (입을 더 벌려요)', 'très 트헤 (매우)'], ['u', '위 (입술은 우 모양 그대로)', 'salut 쌀뤼 (안녕)'],
  ['eu', '외', 'deux 되 (2)'], ['r', 'ㅎ (목 안쪽을 긁어요)', 'merci 메흐씨 (감사)'], ['ch', '슈', 'gauche 고슈 (왼쪽)'],
  ['gn', '니', 'magnifique 마니피끄 (멋진)'], ['ç', 'ㅆ', 'français 프항쎄 (프랑스어)'], ['h', '소리 없음', 'huit 위뜨 (8)'],
  ['단어 끝 자음', '대개 소리 없음', 'croissant의 t, vous의 s']
];

// 단어: 날짜별 10개. 프랑스어|한글 발음|뜻 (le·un은 남성, la·une은 여성)
const WORDS = Object.fromEntries(Object.entries({
1: `madame|마담|부인, ~씨 (여자)
monsieur|므씨외|~씨 (남자)
l'ami|라미|친구 (남자)
l'amie|라미|친구 (여자)
le jour|르 쥬흐|낮, 날
le soir|르 쑤아흐|저녁
la nuit|라 뉘|밤
le matin|르 마땡|아침
bien|비앵|잘, 좋게
beaucoup|보꾸|많이`,
2: `le thé|르 떼|차
le lait|르 레|우유
le pain|르 뺑|빵
le beurre|르 뵈흐|버터
le sucre|르 쒸크흐|설탕
le sel|르 쎌|소금
la bière|라 비에흐|맥주
le jus|르 쥐|주스
chaud|쇼|뜨거운
froid|프후아|차가운`,
3: `ici|이씨|여기
là|라|저기, 거기
avec|아베끄|~와 함께
sans|쌍|~ 없이
et|에|그리고
ou|우|또는
mais|메|하지만
très|트헤|매우
un peu|앵 쁘|조금
aujourd'hui|오쥬흐뒤|오늘`,
4: `le nom|르 농|이름, 성
le pays|르 뻬이|나라
la Corée|라 꼬헤|한국
la France|라 프항스|프랑스
la famille|라 파미으|가족
le mari|르 마히|남편
la femme|라 팜|여자, 아내
l'enfant|랑팡|아이
étudiant|에뛰디앙|대학생 (남자)
travailler|트하바이예|일하다`,
6: `onze|옹즈|11
douze|두즈|12
treize|트헤즈|13
quatorze|꺄또흐즈|14
quinze|깽즈|15
seize|쎄즈|16
vingt|뱅|20
trente|트항뜨|30
cinquante|쌩깡뜨|50
cent|쌍|100`,
7: `l'euro|뢰호|유로
le prix|르 프히|가격
la tasse|라 따쓰|(손잡이 있는) 잔
le gâteau|르 갸또|케이크
le chocolat|르 쇼꼴라|초콜릿
la glace|라 글라쓰|아이스크림, 얼음
le sandwich|르 쌍드위치|샌드위치
petit|쁘띠|작은
grand|그항|큰
encore|앙꼬흐|더, 다시`,
8: `le menu|르 므뉘|세트 메뉴
l'entrée|랑트헤|전채, 입구
le dessert|르 데쎄흐|디저트
la viande|라 비앙드|고기
le poisson|르 뿌아쏭|생선
le poulet|르 뿔레|닭고기
le légume|르 레귐|채소
le riz|르 히|쌀, 밥
la soupe|라 쑤쁘|수프
manger|망제|먹다`,
9: `le verre|르 베흐|유리잔
l'assiette|라씨에뜨|접시
la fourchette|라 푸흐셰뜨|포크
le couteau|르 꾸또|칼
la cuillère|라 뀌예흐|숟가락
l'œuf|뢰프|달걀
l'argent|라흐쟝|돈
délicieux|델리씨외|맛있는
boire|부아흐|마시다
payer|뻬이예|돈을 내다`,
11: `la rue|라 휘|거리, 길
la place|라 쁠라쓰|광장, 자리
le pont|르 뽕|다리
le musée|르 뮈제|박물관, 미술관
l'église|레글리즈|성당, 교회
la pharmacie|라 파흐마씨|약국
la banque|라 방끄|은행
près|프헤|가까이
entre|앙트흐|~ 사이에
marcher|마흐셰|걷다`,
12: `le train|르 트행|기차
le bus|르 뷔쓰|버스
l'avion|라비옹|비행기
le taxi|르 딱씨|택시
l'aéroport|라에호뽀흐|공항
le départ|르 데빠흐|출발
l'arrivée|라히베|도착
l'heure|뢰흐|시간, 시
demain|드맹|내일
partir|빠흐띠흐|떠나다`,
13: `l'hôtel|로뗄|호텔
la clé|라 끌레|열쇠
le lit|르 리|침대
la douche|라 두슈|샤워
la serviette|라 쎄흐비에뜨|수건, 냅킨
l'ascenseur|라쌍쐬흐|승강기
l'étage|레따쥬|층
la fenêtre|라 프네트흐|창문
la porte|라 뽀흐뜨|문
dormir|도흐미흐|자다`,
14: `le magasin|르 마갸쟁|가게
la robe|라 호브|원피스
le pantalon|르 빵딸롱|바지
la chaussure|라 쇼쒸흐|신발
le sac|르 싹|가방
la taille|라 따이으|치수, 키
la couleur|라 꿀뢰흐|색
noir|누아흐|검은
blanc|블랑|흰
acheter|아슈떼|사다`,
16: `le mot|르 모|단어
la langue|라 랑그|언어, 혀
la question|라 께스띠옹|질문
la réponse|라 헤뽕쓰|대답
parler|빠흘레|말하다
écouter|에꾸떼|듣다
lire|리흐|읽다
écrire|에크히흐|쓰다
comprendre|꽁프항드흐|이해하다
facile|파씰|쉬운`,
17: `le temps|르 땅|시간, 날씨
le soleil|르 쏠레이으|해
la pluie|라 쁠뤼|비
la ville|라 빌|도시
la mer|라 메흐|바다
le voyage|르 부아이아쥬|여행
la semaine|라 쓰멘|주, 일주일
le mois|르 무아|달, 월
beau|보|아름다운
voir|부아흐|보다`,
18: `la musique|라 뮈지끄|음악
le film|르 필므|영화
le livre|르 리브흐|책
le jardin|르 쟈흐댕|정원
la fête|라 페뜨|축제, 파티
aimer|에메|좋아하다
détester|데떼스떼|싫어하다
préférer|프헤페헤|더 좋아하다
ensemble|앙쌍블르|함께
toujours|뚜쥬흐|항상`,
19: `la tête|라 떼뜨|머리
le dos|르 도|등
la fièvre|라 피에브흐|열
le médecin|르 메드쌩|의사
l'hôpital|로삐딸|병원
le médicament|르 메디꺄망|약
le portefeuille|르 뽀흐뜨푀이으|지갑
le vol|르 볼|도난, 비행편
malade|말라드|아픈
vite|비뜨|빨리`
}).map(([d, s]) => [d, s.split('\n').map(l => l.split('|'))]));

// 알파벳: 글자, 이름 읽기, 예시 단어, 발음, 뜻
const ALPHA = `A|아|ami|아미|친구
B|베|banque|방끄|은행
C|쎄|café|꺄페|커피
D|데|deux|되|2
E|으|euro|외호|유로
F|에프|film|필므|영화
G|제|gare|갸흐|기차역
H|아슈|hôtel|오뗄|호텔
I|이|ici|이씨|여기
J|지|jour|쥬흐|날
K|까|kilo|낄로|킬로
L|엘|lait|레|우유
M|엠|merci|메흐씨|감사
N|엔|nuit|뉘|밤
O|오|oui|위|네
P|뻬|pain|뺑|빵
Q|뀌|quatre|꺄트흐|4
R|에흐|rue|휘|거리
S|에쓰|soir|쑤아흐|저녁
T|떼|train|트행|기차
U|위|une|윈|하나
V|베|vin|뱅|와인
W|두블르 베|wagon|바공|객차
X|익쓰|taxi|딱씨|택시
Y|이그헥|yaourt|야우흐뜨|요구르트
Z|제드|zéro|제호|0`.split('\n').map(l => l.split('|'));
const ACCENTS = [
  ['é', '악상 떼귀', '“에”로 또렷하게 읽어요', 'café', '꺄페', '커피'],
  ['è à ù', '악상 그하브', 'è는 입을 더 벌린 “에”, à와 ù는 소리가 그대로예요', 'très', '트헤', '매우'],
  ['ê â î ô û', '악상 씨흐꽁플렉스', '모자 모양이에요. ê는 입을 벌린 “에”예요', 'fenêtre', '프네트흐', '창문'],
  ['ë ï', '트헤마', '앞 글자와 따로 끊어 읽어요', 'Noël', '노엘', '크리스마스'],
  ['ç', '쎄디으', 'a, o, u 앞에서도 “ㅆ”으로 읽어요', 'français', '프항쎄', '프랑스어']
];
