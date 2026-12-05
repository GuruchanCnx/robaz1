import type { Lang } from './i18n';
import type { KidsBadgeRecord, KidsMissionRecord, KidsQuizRecord } from './firestoreService';

export interface KidsUiLocale {
  eyebrow: string;
  ptsSuffix: string;
  explorerLevelPill: (level: number) => string;
  questionBanner: (idx: number, total: number, pts: number) => string;
  scoreLabel: string;
  correctFeedback: string;
  wrongFeedback: string;
  nextQuestion: string;
  yourProgress: string;
  explorerLevelLabel: string;
  viewBadgesBtn: (earned: number, total: number) => string;
  earnedTag: string;
  progressLabel: string;
  completedTag: string;
  completeMissionBtn: string;
  missionCompletedToast: (pts: number) => string;
  rarities: Record<KidsBadgeRecord['rarity'], string>;
}

const KIDS_UI_COPY: Record<Lang, KidsUiLocale> = {
  EN: {
    eyebrow: 'PETITE ROSETTE • AGES 6–12',
    ptsSuffix: 'pts',
    explorerLevelPill: (lvl) => `Level ${lvl} Explorer`,
    questionBanner: (idx, total, pts) => `QUESTION ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: 'Score',
    correctFeedback: '✓ Correct!',
    wrongFeedback: '✗ Not quite',
    nextQuestion: 'Next Question →',
    yourProgress: 'Your Progress',
    explorerLevelLabel: 'Explorer Level',
    viewBadgesBtn: (e, t) => `View Badges (${e}/${t})`,
    earnedTag: 'Earned',
    progressLabel: 'Progress',
    completedTag: 'Completed',
    completeMissionBtn: 'Complete Mission',
    missionCompletedToast: (pts) => `Mission completed! +${pts} Explorer pts`,
    rarities: { Common: 'Common', Rare: 'Rare', Epic: 'Epic', Legendary: 'Legendary' },
  },
  TH: {
    eyebrow: 'เพทิท โรเซตต์ • อายุ 6–12 ปี',
    ptsSuffix: 'คะแนน',
    explorerLevelPill: (lvl) => `นักสำรวจระดับ ${lvl}`,
    questionBanner: (idx, total, pts) => `คำถาม ${idx} / ${total} • ${pts} คะแนน`,
    scoreLabel: 'คะแนน',
    correctFeedback: '✓ ถูกต้อง!',
    wrongFeedback: '✗ ยังไม่ถูก',
    nextQuestion: 'ข้อถัดไป →',
    yourProgress: 'ความคืบหน้าของคุณ',
    explorerLevelLabel: 'ระดับนักสำรวจ',
    viewBadgesBtn: (e, t) => `ดูเหรียญรางวัล (${e}/${t})`,
    earnedTag: 'ได้รับแล้ว',
    progressLabel: 'ความคืบหน้า',
    completedTag: 'สำเร็จแล้ว',
    completeMissionBtn: 'ทำภารกิจสำเร็จ',
    missionCompletedToast: (pts) => `ทำภารกิจสำเร็จ! +${pts} คะแนนนักสำรวจ`,
    rarities: { Common: 'ทั่วไป', Rare: 'หายาก', Epic: 'พิเศษ', Legendary: 'ตำนาน' },
  },
  FR: {
    eyebrow: 'PETITE ROSETTE • 6–12 ANS',
    ptsSuffix: 'pts',
    explorerLevelPill: (lvl) => `Explorateur Niv. ${lvl}`,
    questionBanner: (idx, total, pts) => `QUESTION ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: 'Score',
    correctFeedback: '✓ Bravo !',
    wrongFeedback: '✗ Presque !',
    nextQuestion: 'Question suivante →',
    yourProgress: 'Votre Progression',
    explorerLevelLabel: 'Niveau Explorateur',
    viewBadgesBtn: (e, t) => `Voir les Badges (${e}/${t})`,
    earnedTag: 'Débloqué',
    progressLabel: 'Progression',
    completedTag: 'Terminée',
    completeMissionBtn: 'Valider la Mission',
    missionCompletedToast: (pts) => `Mission réussie ! +${pts} pts Explorateur`,
    rarities: { Common: 'Commun', Rare: 'Rare', Epic: 'Épique', Legendary: 'Légendaire' },
  },
  JA: {
    eyebrow: 'PETITE ROSETTE • 対象 6–12歳',
    ptsSuffix: 'pts',
    explorerLevelPill: (lvl) => `レベル ${lvl} エクスプローラー`,
    questionBanner: (idx, total, pts) => `問題 ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: 'スコア',
    correctFeedback: '✓ 正解！',
    wrongFeedback: '✗ おしい！',
    nextQuestion: '次の問題 →',
    yourProgress: 'あなたの進捗',
    explorerLevelLabel: '探検レベル',
    viewBadgesBtn: (e, t) => `バッジを見る (${e}/${t})`,
    earnedTag: '獲得済み',
    progressLabel: '進捗',
    completedTag: '完了',
    completeMissionBtn: 'ミッション完了',
    missionCompletedToast: (pts) => `ミッション完了！ +${pts} ポイント獲得`,
    rarities: { Common: 'コモン', Rare: 'レア', Epic: 'エピック', Legendary: 'レジェンド' },
  },
  ZH: {
    eyebrow: 'PETITE ROSETTE • 6–12 岁探索营',
    ptsSuffix: '分',
    explorerLevelPill: (lvl) => `${lvl} 级探索者`,
    questionBanner: (idx, total, pts) => `第 ${idx} / ${total} 题 • ${pts} 分`,
    scoreLabel: '得分',
    correctFeedback: '✓ 回答正确！',
    wrongFeedback: '✗ 再想一想',
    nextQuestion: '下一题 →',
    yourProgress: '你的成长进度',
    explorerLevelLabel: '探索等级',
    viewBadgesBtn: (e, t) => `查看徽章 (${e}/${t})`,
    earnedTag: '已获得',
    progressLabel: '进度',
    completedTag: '已完成',
    completeMissionBtn: '完成任务',
    missionCompletedToast: (pts) => `任务完成！+${pts} 探索积分`,
    rarities: { Common: '普通', Rare: '稀有', Epic: '史诗', Legendary: '传说' },
  },
  KO: {
    eyebrow: 'PETITE ROSETTE • 6–12세 사파리',
    ptsSuffix: '점',
    explorerLevelPill: (lvl) => `레벨 ${lvl} 탐험가`,
    questionBanner: (idx, total, pts) => `질문 ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: '점수',
    correctFeedback: '✓ 정답!',
    wrongFeedback: '✗ 아쉬워요',
    nextQuestion: '다음 문제 →',
    yourProgress: '나의 진행률',
    explorerLevelLabel: '탐험가 레벨',
    viewBadgesBtn: (e, t) => `배지 보기 (${e}/${t})`,
    earnedTag: '획득함',
    progressLabel: '진행률',
    completedTag: '완료됨',
    completeMissionBtn: '미션 완료하기',
    missionCompletedToast: (pts) => `미션 완료! +${pts} 탐험 포인트`,
    rarities: { Common: '일반', Rare: '레어', Epic: '에픽', Legendary: '전설' },
  },
  ES: {
    eyebrow: 'PETITE ROSETTE • 6–12 AÑOS',
    ptsSuffix: 'pts',
    explorerLevelPill: (lvl) => `Explorador Nivel ${lvl}`,
    questionBanner: (idx, total, pts) => `PREGUNTA ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: 'Puntos',
    correctFeedback: '✓ ¡Correcto!',
    wrongFeedback: '✗ Casi',
    nextQuestion: 'Siguiente pregunta →',
    yourProgress: 'Tu Progreso',
    explorerLevelLabel: 'Nivel Explorador',
    viewBadgesBtn: (e, t) => `Ver Insignias (${e}/${t})`,
    earnedTag: 'Conseguida',
    progressLabel: 'Progreso',
    completedTag: 'Completada',
    completeMissionBtn: 'Completar Misión',
    missionCompletedToast: (pts) => `¡Misión completada! +${pts} pts`,
    rarities: { Common: 'Común', Rare: 'Rara', Epic: 'Épica', Legendary: 'Legendaria' },
  },
  DE: {
    eyebrow: 'PETITE ROSETTE • 6–12 JAHRE',
    ptsSuffix: 'Pkt.',
    explorerLevelPill: (lvl) => `Entdecker-Level ${lvl}`,
    questionBanner: (idx, total, pts) => `FRAGE ${idx} / ${total} • ${pts} PKT`,
    scoreLabel: 'Punkte',
    correctFeedback: '✓ Richtig!',
    wrongFeedback: '✗ Knapp daneben',
    nextQuestion: 'Nächste Frage →',
    yourProgress: 'Dein Fortschritt',
    explorerLevelLabel: 'Entdecker-Stufe',
    viewBadgesBtn: (e, t) => `Abzeichen ansehen (${e}/${t})`,
    earnedTag: 'Verdient',
    progressLabel: 'Fortschritt',
    completedTag: 'Abgeschlossen',
    completeMissionBtn: 'Mission abschließen',
    missionCompletedToast: (pts) => `Mission erfüllt! +${pts} Entdecker-Pkt.`,
    rarities: { Common: 'Gewöhnlich', Rare: 'Selten', Epic: 'Episch', Legendary: 'Legendär' },
  },
  IT: {
    eyebrow: 'PETITE ROSETTE • 6–12 ANNI',
    ptsSuffix: 'pt',
    explorerLevelPill: (lvl) => `Esploratore Liv. ${lvl}`,
    questionBanner: (idx, total, pts) => `DOMANDA ${idx} / ${total} • ${pts} PT`,
    scoreLabel: 'Punteggio',
    correctFeedback: '✓ Esatto!',
    wrongFeedback: '✗ Quasi',
    nextQuestion: 'Prossima domanda →',
    yourProgress: 'I Tuoi Progressi',
    explorerLevelLabel: 'Livello Esploratore',
    viewBadgesBtn: (e, t) => `Vedi Badge (${e}/${t})`,
    earnedTag: 'Ottenuto',
    progressLabel: 'Progresso',
    completedTag: 'Completata',
    completeMissionBtn: 'Completa Missione',
    missionCompletedToast: (pts) => `Missione completata! +${pts} pt`,
    rarities: { Common: 'Comune', Rare: 'Raro', Epic: 'Epico', Legendary: 'Leggendario' },
  },
  PT: {
    eyebrow: 'PETITE ROSETTE • 6–12 ANOS',
    ptsSuffix: 'pts',
    explorerLevelPill: (lvl) => `Explorador Nível ${lvl}`,
    questionBanner: (idx, total, pts) => `PERGUNTA ${idx} / ${total} • ${pts} PTS`,
    scoreLabel: 'Pontos',
    correctFeedback: '✓ Correto!',
    wrongFeedback: '✗ Quase lá',
    nextQuestion: 'Próxima pergunta →',
    yourProgress: 'Seu Progresso',
    explorerLevelLabel: 'Nível Explorador',
    viewBadgesBtn: (e, t) => `Ver Medalhas (${e}/${t})`,
    earnedTag: 'Conquistada',
    progressLabel: 'Progresso',
    completedTag: 'Concluída',
    completeMissionBtn: 'Concluir Missão',
    missionCompletedToast: (pts) => `Missão concluída! +${pts} pts`,
    rarities: { Common: 'Comum', Rare: 'Raro', Epic: 'Épico', Legendary: 'Lendário' },
  },
  AR: {
    eyebrow: 'صغار روزيت • 6–12 سنة',
    ptsSuffix: 'نقطة',
    explorerLevelPill: (lvl) => `مستكشف المستوى ${lvl}`,
    questionBanner: (idx, total, pts) => `السؤال ${idx} / ${total} • ${pts} نقطة`,
    scoreLabel: 'النقاط',
    correctFeedback: '✓ إجابة صحيحة!',
    wrongFeedback: '✗ حاول مجدداً',
    nextQuestion: 'السؤال التالي ←',
    yourProgress: 'تقدمك',
    explorerLevelLabel: 'مستوى المستكشف',
    viewBadgesBtn: (e, t) => `عرض الشارات (${e}/${t})`,
    earnedTag: 'مكتسبة',
    progressLabel: 'التقدم',
    completedTag: 'مكتملة',
    completeMissionBtn: 'إتمام المهمة',
    missionCompletedToast: (pts) => `أحسنت! +${pts} نقطة استكشاف`,
    rarities: { Common: 'شائعة', Rare: 'نادرة', Epic: 'ملحمية', Legendary: 'أسطورية' },
  },
  HI: {
    eyebrow: 'नन्हे रोज़ेट • 6–12 वर्ष',
    ptsSuffix: 'अंक',
    explorerLevelPill: (lvl) => `स्तर ${lvl} अन्वेषक`,
    questionBanner: (idx, total, pts) => `प्रश्न ${idx} / ${total} • ${pts} अंक`,
    scoreLabel: 'स्कोर',
    correctFeedback: '✓ बिल्कुल सही!',
    wrongFeedback: '✗ थोड़ा और प्रयास',
    nextQuestion: 'अगला प्रश्न →',
    yourProgress: 'आपकी प्रगति',
    explorerLevelLabel: 'अन्वेषक स्तर',
    viewBadgesBtn: (e, t) => `बैज देखें (${e}/${t})`,
    earnedTag: 'अर्जित',
    progressLabel: 'प्रगति',
    completedTag: 'पूर्ण',
    completeMissionBtn: 'मिशन पूरा करें',
    missionCompletedToast: (pts) => `मिशन पूरा हुआ! +${pts} अंक`,
    rarities: { Common: 'सामान्य', Rare: 'दुर्लभ', Epic: 'महाकाव्य', Legendary: 'पौराणिक' },
  },
};

const QUIZ_TRANSLATIONS: Partial<Record<Lang, Record<string, Pick<KidsQuizRecord, 'question' | 'options' | 'explanation'>>>> = {
  TH: {
    q1: { question: 'เสือดาวส่วนใหญ่อาศัยอยู่ที่ใด?', options: ['ทะเลทราย', 'ป่าและทุ่งหญ้าสะวันนาในแอฟริกา/เอเชีย', 'ขั้วโลกเหนือ', 'มหาสมุทร'], explanation: 'เสือดาวอาศัยในป่า ทุ่งหญ้าสะวันนา และภูเขาทั่วทวีปแอฟริกาและเอเชีย' },
    q2: { question: 'ลวดลายจุดบนตัวเสือดาวเรียกว่าอะไร?', options: ['ลายทาง', 'โรเซตต์ (Rosettes)', 'จุดกลม', 'ลายดาว'], explanation: 'เรียกว่า โรเซตต์ (Rosettes) เช่นเดียวกับชื่อของเรา โดยเสือดาวแต่ละตัวมีลายเฉพาะตัวเหมือนลายนิ้วมือ' },
    q3: { question: 'เสือดาววิ่งเร็วสุดได้กี่กิโลเมตรต่อชั่วโมง?', options: ['20 กม./ชม.', '58 กม./ชม.', '120 กม./ชม.', '10 กม./ชม.'], explanation: 'วิ่งได้เร็วสูงสุดถึง 58 กม./ชม. และกระโดดไกลได้ถึง 6 เมตรในครั้งเดียว!' },
  },
  FR: {
    q1: { question: 'Où vivent principalement les léopards ?', options: ['Désert', 'Forêts & savanes d’Afrique/Asie', 'Pôle Nord', 'Océan'], explanation: 'Les léopards vivent dans les forêts, savanes et montagnes d’Afrique et d’Asie.' },
    q2: { question: 'Comment s’appellent les taches du léopard ?', options: ['Rayures', 'Rosettes', 'Pois', 'Étoiles'], explanation: 'Les rosettes — d’où notre nom ! Chaque motif est unique comme une empreinte digitale.' },
    q3: { question: 'À quelle vitesse un léopard peut-il sprinter ?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: 'Jusqu’à 58 km/h — et ils peuvent bondir de 6 mètres en un seul saut !' },
  },
  JA: {
    q1: { question: 'ヒョウは主にどこに生息していますか？', options: ['砂漠', 'アフリカ・アジアの森林やサバンナ', '北極', '海'], explanation: 'ヒョウはアフリカやアジアの森林、サバンナ、山岳地帯に暮らしています。' },
    q2: { question: 'ヒョウの体の斑点模様は何と呼ばれますか？', options: ['ストライプ', 'ロゼット（バラ模様）', 'ドット', '星'], explanation: 'ロゼット（Rosettes）と呼ばれ、人間の指紋のように一頭ずつ模様が異なります。' },
    q3: { question: 'ヒョウの最高時速はどのくらいですか？', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: '時速58kmで走り、ひと跳びで6メートルも跳躍できます！' },
  },
  ZH: {
    q1: { question: '野生豹主要栖息在哪里？', options: ['沙漠', '非洲与亚洲的森林及草原', '北极', '海洋'], explanation: '豹广泛栖息在非洲和亚洲的森林、稀树草原和山地之中。' },
    q2: { question: '豹身上的玫瑰状斑纹叫什么？', options: ['条纹', '玫瑰斑纹（Rosettes）', '圆点', '星纹'], explanation: '正是我们品牌名字的由来！每只豹的玫瑰斑纹都像人类指纹一样独一无二。' },
    q3: { question: '豹的短跑最高时速能达到多少？', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: '最高可达每小时 58 公里，一跃可轻松跳过 6 米！' },
  },
  KO: {
    q1: { question: '표범은 주로 어디에서 살아갈까요?', options: ['사막', '아프리카/아시아의 숲과 사바나', '북극', '바다'], explanation: '표범은 아프리카와 아시아의 숲, 사바나, 산악 지대에 서식합니다.' },
    q2: { question: '표범 털의 장미 모양 무늬를 무엇이라 부를까요?', options: ['줄무늬', '로제트(Rosettes)', '물방울', '별무늬'], explanation: '우리 브랜드 이름인 로제트(Rosettes)입니다! 지문처럼 개체마다 모두 다릅니다.' },
    q3: { question: '표범의 최고 달리기 속도는 시속 몇 km일까요?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: '최고 시속 58km로 달리며 한 번에 6미터를 도약할 수 있습니다!' },
  },
  ES: {
    q1: { question: '¿Dónde viven principalmente los leopardos?', options: ['Desierto', 'Bosques y sabanas de África/Asia', 'Polo Norte', 'Océano'], explanation: 'Los leopardos habitan bosques, sabanas y montañas de África y Asia.' },
    q2: { question: '¿Cómo se llaman las manchas de su pelaje?', options: ['Rayas', 'Rosetas', 'Puntos', 'Estrellas'], explanation: '¡Rosetas, como nuestro nombre! Cada leopardo tiene un patrón único como una huella.' },
    q3: { question: '¿Qué velocidad alcanza un leopardo al correr?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: 'Hasta 58 km/h y pueden saltar 6 metros horizontalmente de un solo impulso.' },
  },
  DE: {
    q1: { question: 'Wo leben Leoparden hauptsächlich?', options: ['Wüste', 'Wälder & Savannen Afrikas/Asiens', 'Nordpol', 'Ozean'], explanation: 'Leoparden leben in Wäldern, Savannen und Bergen in Afrika und Asien.' },
    q2: { question: 'Wie nennt man die Flecken des Leoparden?', options: ['Streifen', 'Rosetten', 'Punkte', 'Sterne'], explanation: 'Rosetten — wie unser Name! Jedes Muster ist so einzigartig wie ein Fingerabdruck.' },
    q3: { question: 'Wie schnell kann ein Leopard sprinten?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: 'Bis zu 58 km/h — und mit einem Satz springen sie bis zu 6 Meter weit!' },
  },
  IT: {
    q1: { question: 'Dove vivono principalmente i leopardi?', options: ['Deserto', 'Foreste e savane di Africa/Asia', 'Polo Nord', 'Oceano'], explanation: 'I leopardi vivono tra foreste, savane e montagne in Africa e Asia.' },
    q2: { question: 'Come si chiamano le macchie del leopardo?', options: ['Strisce', 'Rosette', 'Puntini', 'Stelle'], explanation: 'Rosette — come il nostro nome! Ogni manto è unico come un’impronta digitale.' },
    q3: { question: 'A che velocità può correre un leopardo?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: 'Fino a 58 km/h — e può compiere balzi di 6 metri in un solo salto!' },
  },
  PT: {
    q1: { question: 'Onde os leopardos vivem principalmente?', options: ['Deserto', 'Florestas e savanas da África/Ásia', 'Polo Norte', 'Oceano'], explanation: 'Eles vivem em florestas, savanas e montanhas pela África e Ásia.' },
    q2: { question: 'Como são chamadas as manchas do leopardo?', options: ['Listras', 'Rosetas', 'Bolinhas', 'Estrelas'], explanation: 'Rosetas — como nosso nome! Cada padrão é único como uma impressão digital.' },
    q3: { question: 'A que velocidade um leopardo pode correr?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], explanation: 'Até 58 km/h, saltando até 6 metros em um único impulso!' },
  },
  AR: {
    q1: { question: 'أين تعيش النمور البرية بشكل رئيسي؟', options: ['الصحراء', 'غابات وسافانا أفريقيا وآسيا', 'القطب الشمالي', 'المحيط'], explanation: 'تعيش النمور في غابات وسافانا وجبال أفريقيا وآسيا.' },
    q2: { question: 'ماذا تسمى البقع على فراء النمر؟', options: ['خطوط', 'وريدات (Rosettes)', 'نقاط', 'نجوم'], explanation: 'الوريدات — مثل اسم دارنا! ولكل نمر نمط فريد كبصمة الإصبع.' },
    q3: { question: 'ما أقصى سرعة يركض بها النمر؟', options: ['20 كم/س', '58 كم/س', '120 كم/س', '10 كم/س'], explanation: 'يصل إلى 58 كم/ساعة ويمكنه القفز لمسافة 6 أمتار بوثبة واحدة!' },
  },
  HI: {
    q1: { question: 'तेंदुए मुख्य रूप से कहाँ रहते हैं?', options: ['रेगिस्तान', 'अफ्रीका/एशिया के जंगल और सवाना', 'उत्तरी ध्रुव', 'समुद्र'], explanation: 'तेंदुए अफ्रीका और एशिया के जंगलों, सवाना और पहाड़ों में रहते हैं।' },
    q2: { question: 'तेंदुए के शरीर के धब्बों को क्या कहते हैं?', options: ['धारियाँ', 'रोज़ेट्स (Rosettes)', 'बिंदु', 'सितारे'], explanation: 'इन्हें रोज़ेट्स कहते हैं — उंगली के निशान की तरह हर तेंदुए का पैटर्न अनोखा होता है!' },
    q3: { question: 'एक तेंदुआ कितनी तेज़ दौड़ सकता है?', options: ['20 किमी/घं', '58 किमी/घं', '120 किमी/घं', '10 किमी/घं'], explanation: '58 किमी/घंटा तक — और एक छलांग में 6 मीटर कूद सकता है!' },
  },
};

const BADGE_TRANSLATIONS: Partial<Record<Lang, Record<string, { name: string; desc: string }>>> = {
  TH: {
    b1: { name: 'ผู้สังเกตเสือดาว', desc: 'ตอบคำถามซาฟารีข้อแรกถูกต้อง' },
    b2: { name: 'ผู้พิทักษ์ผืนป่า', desc: 'สะสมคะแนนครบ 100 คะแนน' },
    b3: { name: 'ปรมาจารย์โรเซตต์', desc: 'ตอบคำถามอนุรักษ์ครบทุกข้อ' },
    b4: { name: 'ผู้พิทักษ์สัตว์ป่า', desc: 'ทำภารกิจนักสำรวจสำเร็จครบทุกด่าน' },
    b5: { name: 'นักท่องราตรี', desc: 'ทำคะแนนได้ถึง 150 คะแนน' },
    b6: { name: 'ฮีโร่แห่งการอนุรักษ์', desc: 'ร่วมสนับสนุนกองทุนเสือดาว 3%' },
  },
  FR: {
    b1: { name: 'Guetteur Léopard', desc: 'Répondez correctement au premier quiz Safari' },
    b2: { name: 'Gardien de la Jungle', desc: 'Atteignez 100 points d’explorateur' },
    b3: { name: 'Maître des Rosettes', desc: 'Complétez tous les quiz de conservation' },
    b4: { name: 'Protecteur Sauvage', desc: 'Terminez toutes les missions d’exploration' },
    b5: { name: 'Veilleur Nocturne', desc: 'Obtenez 150 points d’explorateur' },
    b6: { name: 'Héros de la Nature', desc: 'Soutenez le Fonds Léopard 3 %' },
  },
  JA: {
    b1: { name: 'レオパード発見者', desc: '最初のクイズに正解する' },
    b2: { name: 'ジャングルの守護者', desc: '100ポイントを達成する' },
    b3: { name: 'ロゼットマスター', desc: 'すべての保護クイズを完了する' },
    b4: { name: '野生の守り手', desc: 'すべての探索ミッションを完了' },
    b5: { name: '夜の追跡者', desc: '150ポイントを達成する' },
    b6: { name: '保護ヒーロー', desc: '3%保護基金を応援する' },
  },
  ZH: {
    b1: { name: '野豹观察员', desc: '答对第一道野生豹探索问答' },
    b2: { name: '雨林守护者', desc: '累计获得 100 探索积分' },
    b3: { name: '玫瑰斑纹大师', desc: '完成全部每日野生豹知识问答' },
    b4: { name: '荒野卫士', desc: '完成所有探索挑战任务' },
    b5: { name: '夜行巡林客', desc: '累计达到 150 探索积分' },
    b6: { name: '保育小英雄', desc: '支持 3% 野生豹保护基金' },
  },
  KO: {
    b1: { name: '표범 탐지대', desc: '첫 사파리 퀴즈를 맞히세요' },
    b2: { name: '정글 수호자', desc: '탐험 점수 100점 달성' },
    b3: { name: '로제트 마스터', desc: '모든 보존 퀴즈 완료하기' },
    b4: { name: '야생 수호 영웅', desc: '모든 탐험 미션 완료하기' },
    b5: { name: '밤의 추적자', desc: '150 탐험 포인트 달성' },
    b6: { name: '자연 보호 히어로', desc: '3% 표범 보호 기금 응원하기' },
  },
  ES: {
    b1: { name: 'Ojeador Leopardo', desc: 'Acierta tu primer quiz del Safari' },
    b2: { name: 'Guardián de la Selva', desc: 'Alcanza 100 puntos de explorador' },
    b3: { name: 'Maestro Roseta', desc: 'Completa todos los quiz diarios' },
    b4: { name: 'Protector Salvaje', desc: 'Completa todas las misiones' },
    b5: { name: 'Centinela Nocturno', desc: 'Logra 150 puntos de explorador' },
    b6: { name: 'Héroe Ambiental', desc: 'Apoya el Fondo Leopardo del 3 %' },
  },
  DE: {
    b1: { name: 'Leoparden-Späher', desc: 'Erstes Safari-Quiz richtig lösen' },
    b2: { name: 'Dschungel-Wächter', desc: '100 Entdecker-Punkte erreichen' },
    b3: { name: 'Rosetten-Meister', desc: 'Alle Tagesquizze abschließen' },
    b4: { name: 'Wildnis-Beschützer', desc: 'Alle Entdecker-Missionen beenden' },
    b5: { name: 'Nachtschleicher', desc: '150 Entdecker-Punkte sammeln' },
    b6: { name: 'Naturschutz-Held', desc: '3 %-Leoparden-Fonds unterstützen' },
  },
  IT: {
    b1: { name: 'Osservatore Leopardo', desc: 'Rispondi correttamente al primo quiz' },
    b2: { name: 'Guardiano della Giungla', desc: 'Raggiungi 100 punti esploratore' },
    b3: { name: 'Maestro delle Rosette', desc: 'Completa tutti i quiz giornalieri' },
    b4: { name: 'Protettore Selvatico', desc: 'Completa tutte le missioni' },
    b5: { name: 'Sentinella Notturna', desc: 'Ottieni 150 punti esploratore' },
    b6: { name: 'Eroe della Natura', desc: 'Sostieni il Fondo Leopardo 3%' },
  },
  PT: {
    b1: { name: 'Observador Leopardo', desc: 'Acerte seu primeiro quiz do Safári' },
    b2: { name: 'Guardião da Selva', desc: 'Alcance 100 pontos de explorador' },
    b3: { name: 'Mestre das Rosetas', desc: 'Complete todos os quizzes diários' },
    b4: { name: 'Protetor Selvagem', desc: 'Complete todas as missões' },
    b5: { name: 'Vigia Noturno', desc: 'Alcance 150 pontos de explorador' },
    b6: { name: 'Herói da Conservação', desc: 'Apoie o Fundo Leopardo de 3%' },
  },
  AR: {
    b1: { name: 'راصد النمر', desc: 'أجب عن أول سؤال سفاري بشكل صحيح' },
    b2: { name: 'حارس الغابة', desc: 'اجمع 100 نقطة استكشاف' },
    b3: { name: 'خبير الوريدات', desc: 'أكمل جميع الاختبارات اليومية' },
    b4: { name: 'حامي البرية', desc: 'أكمل جميع مهام المستكشف' },
    b5: { name: 'حارس الليل', desc: 'اجمع 150 نقطة استكشاف' },
    b6: { name: 'بطل البيئة', desc: 'ادعم صندوق النمر بنسبة 3%' },
  },
  HI: {
    b1: { name: 'लेपर्ड स्पॉटर', desc: 'अपना पहला सफारी क्विज़ सही हल करें' },
    b2: { name: 'जंगल गार्जियन', desc: '100 अन्वेषक अंक प्राप्त करें' },
    b3: { name: 'रोज़ेट मास्टर', desc: 'सभी दैनिक संरक्षण क्विज़ पूरे करें' },
    b4: { name: 'वाइल्ड प्रोटेक्टर', desc: 'हर अन्वेषक मिशन पूरा करें' },
    b5: { name: 'नाइट प्रॉलर', desc: '150 अन्वेषक अंक प्राप्त करें' },
    b6: { name: 'संरक्षण नायक', desc: '3% तेंदुआ संरक्षण कोष का समर्थन करें' },
  } as Record<string, { name: string; desc: string }>,
};

const MISSION_TRANSLATIONS: Partial<Record<Lang, Record<string, { title: string; desc: string }>>> = {
  TH: {
    m1: { title: 'วาดลายเสือดาวของคุณ', desc: 'วาดลายจุดโรเซตต์และแบ่งปันความรู้เรื่องการอนุรักษ์ให้ครอบครัวฟัง' },
    m2: { title: 'นักสำรวจถิ่นอาศัย', desc: 'ค้นพบเขตรักษาพันธุ์เสือดาว 3 แห่งในไทย ศรีลังกา และแอฟริกาใต้' },
    m3: { title: 'แชมป์ควิซอนุรักษ์', desc: 'ตอบคำถามในชุด Safari Quiz ให้ครบทุกข้อ' },
  },
  FR: {
    m1: { title: 'Dessine ton Léopard', desc: 'Esquisse un motif rosette et partage un fait de conservation avec ta famille.' },
    m2: { title: 'Explorateur d’Habitats', desc: 'Découvre 3 réserves de léopards en Thaïlande, au Sri Lanka et en Afrique du Sud.' },
    m3: { title: 'Champion du Quiz', desc: 'Réponds à chaque question du deck Safari.' },
  },
  JA: {
    m1: { title: 'マイレオパードを描こう', desc: 'ロゼット模様を描いて家族に保護豆知識を紹介しよう。' },
    m2: { title: '生息地エクスプローラー', desc: 'タイ・スリランカ・南アフリカの3つの保護区を学ぼう。' },
    m3: { title: 'クイズチャンピオン', desc: 'サファリクイズの全問題にチャレンジしよう。' },
  },
  ZH: {
    m1: { title: '绘制你的小猎豹', desc: '画一幅玫瑰豹纹图案，并与家人分享一条野生豹保护知识。' },
    m2: { title: '栖息地探索者', desc: '探索泰国、斯里兰卡和南非的三大野豹自然保护区。' },
    m3: { title: '问答小冠军', desc: '挑战并回答探索营问答牌组中的所有问题。' },
  },
  KO: {
    m1: { title: '나만의 표범 그리기', desc: '로제트 무늬를 그리고 가족과 보존 이야기를 나누어 보세요.' },
    m2: { title: '서식지 탐험가', desc: '태국, 스리랑카, 남아공의 3대 표범 보호구역을 알아보세요.' },
    m3: { title: '퀴즈 챔피언', desc: '사파리 퀴즈의 모든 문제를 풀어보세요.' },
  },
  ES: {
    m1: { title: 'Dibuja tu Leopardo', desc: 'Traza un estampado de rosetas y comparte un dato de conservación en casa.' },
    m2: { title: 'Explorador de Hábitat', desc: 'Descubre 3 reservas de leopardos en Tailandia, Sri Lanka y Sudáfrica.' },
    m3: { title: 'Campeón del Quiz', desc: 'Responde todas las preguntas del Safari Quiz.' },
  },
  DE: {
    m1: { title: 'Zeichne deinen Leoparden', desc: 'Skizziere ein Rosettenmuster und teile einen Naturschutz-Fakt mit deiner Familie.' },
    m2: { title: 'Lebensraum-Entdecker', desc: 'Entdecke 3 Leoparden-Reservate in Thailand, Sri Lanka und Südafrika.' },
    m3: { title: 'Quiz-Champion', desc: 'Beantworte alle Fragen im Safari-Quiz.' },
  },
  IT: {
    m1: { title: 'Disegna il tuo Leopardo', desc: 'Disegna una fantasia a rosette e condividi una curiosità con la famiglia.' },
    m2: { title: 'Esploratore di Habitat', desc: 'Scopri 3 riserve naturali in Thailandia, Sri Lanka e Sudafrica.' },
    m3: { title: 'Campione del Quiz', desc: 'Rispondi a ogni domanda del Safari Quiz.' },
  },
  PT: {
    m1: { title: 'Desenhe seu Leopardo', desc: 'Faça um desenho de rosetas e compartilhe um fato de conservação com a família.' },
    m2: { title: 'Explorador de Habitats', desc: 'Descubra 3 reservas de leopardos na Tailândia, Sri Lanka e África do Sul.' },
    m3: { title: 'Campeão do Quiz', desc: 'Responda todas as perguntas do Safári Quiz.' },
  },
  AR: {
    m1: { title: 'ارسم نمرك الخاص', desc: 'ارسم نقشة الوريدات وشارك معلومة عن حماية الحياة البرية مع عائلتك.' },
    m2: { title: 'مستكشف المواطن', desc: 'تعرّف على 3 محميات للنمور في تايلاند وسريلانكا وجنوب أفريقيا.' },
    m3: { title: 'بطل الاختبارات', desc: 'أجب عن جميع أسئلة اختبار السفاري.' },
  },
  HI: {
    m1: { title: 'अपना तेंदुआ बनाएँ', desc: 'रोज़ेट पैटर्न बनाएँ और परिवार के साथ संरक्षण तथ्य साझा करें।' },
    m2: { title: 'आवास खोजी', desc: 'थाईलैंड, श्रीलंका और दक्षिण अफ्रीका में 3 तेंदुआ अभयारण्य जानें।' },
    m3: { title: 'क्विज़ चैंपियन', desc: 'सफारी क्विज़ के सभी प्रश्नों का उत्तर दें।' },
  },
};

export function getKidsUiCopy(lang: Lang): KidsUiLocale {
  return KIDS_UI_COPY[lang] || KIDS_UI_COPY.EN;
}

export function getLocalizedQuiz(quiz: KidsQuizRecord, lang: Lang): KidsQuizRecord {
  if (lang === 'EN') return quiz;
  const override = QUIZ_TRANSLATIONS[lang]?.[quiz.id];
  return override ? { ...quiz, ...override } : quiz;
}

export function getLocalizedBadge(badge: KidsBadgeRecord, lang: Lang): KidsBadgeRecord {
  if (lang === 'EN') return badge;
  const override = BADGE_TRANSLATIONS[lang]?.[badge.id];
  return override ? { ...badge, ...override } : badge;
}

export function getLocalizedMission(mission: KidsMissionRecord, lang: Lang): KidsMissionRecord {
  if (lang === 'EN') return mission;
  const override = MISSION_TRANSLATIONS[lang]?.[mission.id];
  return override ? { ...mission, ...override } : mission;
}
