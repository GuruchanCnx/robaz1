import type { Lang } from './i18n';
import type { ProductRecord } from './firestoreService';

type ExtraLang = Exclude<Lang, 'EN' | 'TH' | 'FR'>;

interface LocalizedProductCopy {
  title: string;
  description: string;
}

/**
 * Curated native translations for every catalog item across the 9 added major languages
 * (EN, TH, and FR live directly on each ProductRecord document).
 */
const CURATED_PRODUCT_LOCALES: Record<string, Record<ExtraLang, string>> = {
  p1: {
    JA: 'ジャイプール マルベリーシルク レオパード トレンチコート',
    ZH: '斋浦尔桑蚕丝豹纹风衣',
    KO: '자이푸르 멀베리 실크 레오파드 트렌치 코트',
    ES: 'Gabardina Leopardo en Seda de Morera Jaipur',
    DE: 'Jaipur Maulbeerseiden-Trenchcoat mit Leopardenprint',
    IT: 'Trench Leopardo in Seta di Gelso Jaipur',
    PT: 'Trench Coat Leopardo em Seda Amoreira Jaipur',
    AR: 'معطف ترنش من حرير التوت بنقشة النمر جايبور',
    HI: 'जयपुर शहतूत सिल्क लेपर्ड ट्रेंच कोट',
  },
  p2: {
    JA: 'サンジェルマン レオパード カーフスキン トップハンドルバッグ',
    ZH: '圣日耳曼豹纹小牛皮手提包',
    KO: '생제르맹 레오파드 카프스킨 토트백',
    ES: 'Bolso de Mano Piel de Becerro Leopardo Saint-Germain',
    DE: 'Saint-Germain Kalbsleder-Henkeltasche Leopardenprint',
    IT: 'Borsa a Mano Pelle di Vitello Leopardo Saint-Germain',
    PT: 'Bolsa de Mão Couro de Bezerro Leopardo Saint-Germain',
    AR: 'حقيبة يد جلد العجل بنقشة النمر سان جيرمان',
    HI: 'सेंट-जर्मेन लेपर्ड काफस्किन हैंडबैग',
  },
  p3: {
    JA: 'チェンマイ レオパード ベルベット ローファー',
    ZH: '清迈豹纹丝绒乐福鞋',
    KO: '치앙마이 레오파드 벨벳 스모킹 로퍼',
    ES: 'Mocasines de Terciopelo Leopardo Chiang Mai',
    DE: 'Chiang Mai Samt-Loafer mit Leopardenmuster',
    IT: 'Mocassini in Velluto Leopardo Chiang Mai',
    PT: 'Mocassim Veludo Leopardo Chiang Mai',
    AR: 'حذاء لوفر مخملي بنقشة النمر شيانغ ماي',
    HI: 'चियांग माई लेपर्ड मखमली लोफर',
  },
  p4: {
    JA: 'メゾン ロゼット レオパード カシミヤ スローケット',
    ZH: 'Rosette 工坊豹纹羊绒盖毯',
    KO: '메종 로제트 레오파드 캐시미어 블랭킷',
    ES: 'Manta de Cachemir Leopardo Maison Rosette',
    DE: 'Maison Rosette Kaschmir-Plaid im Leopardenmuster',
    IT: 'Plaid in Cashmere Leopardo Maison Rosette',
    PT: 'Manta Cashmere Leopardo Maison Rosette',
    AR: 'بطانية كشمير بنقشة النمر من دار روزيت',
    HI: 'मेज़ॉन रोज़ेट लेपर्ड कश्मीरी थ्रो कंबल',
  },
  p5: {
    JA: 'プティ・ロゼット レオパード キルティング キッズジャケット',
    ZH: '小小探索家豹纹有机棉绗缝儿童夹克',
    KO: '쁘띠 로제트 레오파드 퀼팅 키즈 재킷',
    ES: 'Chaqueta Infantil Acolchada Leopardo Petite Rosette',
    DE: 'Petite Rosette Steppjacke Leopardenprint für Kinder',
    IT: 'Giacca Trapuntata Bambini Leopardo Petite Rosette',
    PT: 'Jaqueta Infantil Matelassê Leopardo Petite Rosette',
    AR: 'سترة أطفال مبطنة بنقشة النمر للمستكشفين',
    HI: 'पेटिट रोज़ेट लेपर्ड क्विल्टेड किड्स जैकेट',
  },
  p6: {
    JA: 'スコータイ レオパード シルクツイル 90cm スカーフ',
    ZH: '素可泰 90厘米豹纹斜纹真丝方巾',
    KO: '수코타이 레오파드 실크 트윌 90cm 스카프',
    ES: 'Pañuelo de Seda Twill Leopardo Sukhothai 90cm',
    DE: 'Sukhothai Seidentwill-Tuch Leopardenprint 90cm',
    IT: 'Foulard Twill di Seta Leopardo Sukhothai 90cm',
    PT: 'Lenço Sarja de Seda Leopardo Sukhothai 90cm',
    AR: 'وشاح حرير تويل بنقشة النمر سوخوثاي 90 سم',
    HI: 'सुखोथाई लेपर्ड सिल्क ट्विल स्कार्फ 90 सेमी',
  },
  p7: {
    JA: '1974年 パリ・アーカイブ レオパード イブニングケープ',
    ZH: '1974年巴黎典藏豹纹晚宴披肩',
    KO: '1974 파리 아카이브 레오파드 이브닝 케이프',
    ES: 'Capa de Noche Leopardo Archivo París 1974',
    DE: '1974 Paris Archiv Abend-Cape Leopardenprint',
    IT: 'Mantella da Sera Leopardo Archivio Parigi 1974',
    PT: 'Capa Noturna Leopardo Acervo Paris 1974',
    AR: 'كاب سهرة كلاسيكي بنقشة النمر أرشيف باريس 1974',
    HI: '1974 पेरिस आर्काइव लेपर्ड ईवनिंग केप',
  },
  p8: {
    JA: 'ワイヤレスロード レオパード シルク スリップドレス',
    ZH: '曼谷无线路豹纹真丝吊带连衣裙',
    KO: '와이어리스 로드 레오파드 실크 슬립 드레스',
    ES: 'Vestido Lencero en Seda Leopardo Bangkok',
    DE: 'Seiden-Slipkleid Leopardenprint Bangkok',
    IT: 'Abito Sottoveste in Seta Leopardo Bangkok',
    PT: 'Vestido Slip em Seda Leopardo Bangkok',
    AR: 'فستان حريري بنقشة النمر بانكوك',
    HI: 'वायरलेस रोड लेपर्ड सिल्क स्लिप ड्रेस',
  },
  p9: {
    JA: '京都アトリエ レオパード シルク 着物ローブ',
    ZH: '京都工坊豹纹双绉真丝和风长袍',
    KO: '교토 아틀리에 레오파드 실크 기모노 로브',
    ES: 'Túnica Kimono de Seda Leopardo Taller Kioto',
    DE: 'Kyoto Atelier Seiden-Kimono Leopardenprint',
    IT: 'Vestaglia Kimono in Seta Leopardo Atelier Kyoto',
    PT: 'Quimono em Seda Leopardo Ateliê Kyoto',
    AR: 'روب كيمونو حريري بنقشة النمر مشغل كيوتو',
    HI: 'क्योटो एटेलियर लेपर्ड सिल्क किमोनो रोब',
  },
  p10: {
    JA: 'コモ ジャカード レオパード テーラードブレザー',
    ZH: '科莫丝毛提花豹纹修身西装外套',
    KO: '코모 자카드 레오파드 테일러드 블레이저',
    ES: 'Blazer Sastre Jacquard Leopardo Como',
    DE: 'Como Jacquard-Blazer im Leopardenmuster',
    IT: 'Blazer Sartoriale Jacquard Leopardo Como',
    PT: 'Blazer Alfaiataria Jacquard Leopardo Como',
    AR: 'بليزر جاكار مفصل بنقشة النمر كومو',
    HI: 'कोमो जेकॉर्ड लेपर्ड टेलर्ड ब्लेज़र',
  },
  p11: {
    JA: 'アルパイン カシミヤ レオパード ニットカーディガン',
    ZH: '阿尔卑斯双股羊绒豹纹提花开衫',
    KO: '알파인 캐시미어 레오파드 니트 카디건',
    ES: 'Cárdigan de Cachemir Leopardo Alpino',
    DE: 'Alpiner Kaschmir-Cardigan mit Leopardenintarsie',
    IT: 'Cardigan in Cashmere Intarsio Leopardo Alpino',
    PT: 'Cardigã Cashmere Tricô Leopardo Alpino',
    AR: 'كارديجان كشمير محبوك بنقشة النمر',
    HI: 'अल्पाइन कश्मीरी लेपर्ड निट कार्डिगन',
  },
  p12: {
    JA: 'リヴ・ゴーシュ レオパード プリーツ シルクスカート',
    ZH: '左岸豹纹风琴褶真丝半身裙',
    KO: '리브 고슈 레오파드 플리츠 실크 스커트',
    ES: 'Falda Plisada en Seda Leopardo Rive Gauche',
    DE: 'Rive Gauche Plisseerock Seide Leopardenprint',
    IT: 'Gonna Plissettata in Seta Leopardo Rive Gauche',
    PT: 'Saia Plissada em Seda Leopardo Rive Gauche',
    AR: 'تنورة حريرية بطيات بنقشة النمر ريف غوش',
    HI: 'रिव गॉश लेपर्ड प्लीटेड सिल्क स्कर्ट',
  },
  p13: {
    JA: 'フィレンツェ レオパード ポニーヘア クロスボディポーチ',
    ZH: '佛罗伦萨豹纹马毛斜挎包',
    KO: '피렌체 레오파드 포니헤어 크로스바디 파우치',
    ES: 'Bandolera Pelo de Potro Leopardo Florencia',
    DE: 'Florenz Ponyhaar-Umhängetasche Leopardenprint',
    IT: 'Tracolla Cavallino Leopardo Firenze',
    PT: 'Bolsa Transversal Pelo Leopardo Florença',
    AR: 'حقيبة كروس بشعر المهر بنقشة النمر فلورنسا',
    HI: 'फ्लोरेंस लेपर्ड पोनी-हेयर क्रॉसबॉडी पाउच',
  },
  p14: {
    JA: 'バンコク アルチザン レオパード ジャカード トートバッグ',
    ZH: '曼谷匠心豹纹提花托特包',
    KO: '방콕 아티장 레오파드 자카드 토트백',
    ES: 'Bolso Tote Jacquard Leopardo Artesano Bangkok',
    DE: 'Bangkok Jacquard-Shopper mit Leopardenmuster',
    IT: 'Borsa Tote Jacquard Leopardo Artigiano Bangkok',
    PT: 'Bolsa Tote Jacquard Leopardo Artesanal Bangkok',
    AR: 'حقيبة توت جاكار يدوية بنقشة النمر بانكوك',
    HI: 'बैंकॉक आर्टिज़न लेपर्ड जेकॉर्ड टोट बैग',
  },
  p15: {
    JA: 'サヴィル レオパード キルティング トラベルバッグ',
    ZH: '萨维尔菱格豹纹旅行手提袋',
    KO: '새빌 레오파드 퀼팅 트래블 위켄더백',
    ES: 'Bolsa de Viaje Acolchada Leopardo Savile',
    DE: 'Savile Gesteppte Reisetasche Leopardenprint',
    IT: 'Borsone da Viaggio Trapuntato Leopardo Savile',
    PT: 'Mala de Viagem Matelassê Leopardo Savile',
    AR: 'حقيبة سفر مبطنة بنقشة النمر سافيل',
    HI: 'सैविले लेपर्ड क्विल्टेड ट्रैवल बैग',
  },
  p16: {
    JA: 'モナコ レオパード ベルベット ミノディエール クラッチ',
    ZH: '摩纳哥豹纹丝绒晚宴手拿包',
    KO: '모나코 레오파드 벨벳 미노디에르 클러치',
    ES: 'Clutch de Terciopelo Leopardo Mónaco',
    DE: 'Monaco Samt-Abendclutch Leopardenmuster',
    IT: 'Clutch Minaudière Velluto Leopardo Monaco',
    PT: 'Clutch Veludo Leopardo Mônaco',
    AR: 'حقيبة سهرة مخملية بنقشة النمر موناكو',
    HI: 'मोनाको लेपर्ड मखमली क्लच बैग',
  },
  p17: {
    JA: 'マレ エンボス レオパード ジップ カードホルダー',
    ZH: '玛黑区压纹豹纹拉链卡包',
    KO: '마레 엠보싱 레오파드 지퍼 카드지갑',
    ES: 'Tarjetero con Cremallera Leopardo Marais',
    DE: 'Marais Geprägtes Kartenetui Leopardenprint',
    IT: 'Portacarte con Zip Leopardo Marais',
    PT: 'Porta-Cartões Zíper Leopardo Marais',
    AR: 'حافظة بطاقات بسحاب بنقشة النمر ماريه',
    HI: 'मारैस लेपर्ड ज़िप कार्डहोल्डर',
  },
  p18: {
    JA: 'ヴァンドーム レオパード スリングバック キトンヒール',
    ZH: '旺多姆豹纹露跟猫跟鞋',
    KO: '방돔 레오파드 슬링백 키튼힐',
    ES: 'Salones Destalonados Leopardo Vendôme',
    DE: 'Vendôme Slingback-Pumps Leopardenprint',
    IT: 'Décolleté Slingback Leopardo Vendôme',
    PT: 'Scarpin Slingback Leopardo Vendôme',
    AR: 'حذاء سلينغ باك بكعب متوسط بنقشة النمر فاندوم',
    HI: 'वेंडोम लेपर्ड स्लिंगबैक किटन हील्स',
  },
  p19: {
    JA: 'アンダルシア レオパード スエード チェルシーブーツ',
    ZH: '安达卢西亚豹纹绒面切尔西靴',
    KO: '안달루시아 레오파드 스웨이드 첼시 부츠',
    ES: 'Botines Chelsea Ante Leopardo Andalucía',
    DE: 'Andalusien Wildleder Chelsea-Boots Leopardenprint',
    IT: 'Stivaletti Chelsea Camoscio Leopardo Andalusia',
    PT: 'Bota Chelsea Camurça Leopardo Andaluzia',
    AR: 'حذاء تشيلسي من الجلد السويدي بنقشة النمر الأندلس',
    HI: 'अंडालूसिया लेपर्ड सूएड चेल्सी बूट्स',
  },
  p20: {
    JA: 'アマルフィ レオパード リボン エスパドリーユ',
    ZH: '阿马尔菲豹纹亚麻丝带坡跟草编鞋',
    KO: '아말피 레오파드 리본 에스파드리유 웨지',
    ES: 'Alpargatas con Lazos Leopardo Amalfi',
    DE: 'Amalfi Keil-Espadrilles Leopardenprint',
    IT: 'Espadrillas con Nastri Leopardo Amalfi',
    PT: 'Espadrille Anabela Fita Leopardo Amalfi',
    AR: 'حذاء إسبادريل بشرائط حرير بنقشة النمر أمالفي',
    HI: 'अमाल्फी लेपर्ड रिबन एस्पाड्रिल',
  },
  p21: {
    JA: 'パレ・ロワイヤル レオパード サテン ミュール',
    ZH: '皇家宫殿豹纹真丝缎面穆勒鞋',
    KO: '팔레 루아얄 레오파드 새틴 뮬',
    ES: 'Mules de Satén Leopardo Palais Royal',
    DE: 'Palais Royal Satin-Mules Leopardenmuster',
    IT: 'Mules in Raso Leopardo Palais Royal',
    PT: 'Mule Cetim Leopardo Palais Royal',
    AR: 'حذاء ميول ساتان بنقشة النمر القصر الملكي',
    HI: 'पाले रॉयल लेपर्ड सैटिन म्यूल्स',
  },
  p22: {
    JA: 'スコータイ レオパード シルクベルベット クッション2個セット',
    ZH: '素可泰豹纹真丝绒抱枕（一对）',
    KO: '수코타이 레오파드 실크 벨벳 쿠션 2종 세트',
    ES: 'Par de Cojines Terciopelo Leopardo Sukhothai',
    DE: 'Sukhothai Samtkissen-Set (2er) Leopardenprint',
    IT: 'Coppia Cuscini Velluto di Seta Leopardo Sukhothai',
    PT: 'Par de Almofadas Veludo Seda Leopardo Sukhothai',
    AR: 'طقم وسادتين من المخمل الحريري بنقشة النمر سوخوثاي',
    HI: 'सुखोथाई लेपर्ड सिल्क मखमल कुशन जोड़ी',
  },
  p23: {
    JA: 'リモージュ レオパード 金彩磁器 エスプレッソセット',
    ZH: '利摩日24K金边豹纹瓷质浓缩咖啡杯碟',
    KO: '리모주 레오파드 포슬린 에스프레소 잔 세트',
    ES: 'Juego Espresso Porcelana Leopardo Limoges',
    DE: 'Limoges Porzellan-Espressotasse Leopardenmotiv',
    IT: 'Set Espresso Porcellana Leopardo Limoges',
    PT: 'Conjunto Espresso Porcelana Leopardo Limoges',
    AR: 'طقم قهوة إسبريسو بورسلين بنقشة النمر ليموج',
    HI: 'लिमोज़ लेपर्ड पोर्सिलेन एस्प्रेसो कप सेट',
  },
  p24: {
    JA: 'アトラス ハンドタフテッド レオパード ウールラグ',
    ZH: '阿特拉斯手工簇绒豹纹羊毛地毯',
    KO: '아틀라스 핸드터프티드 레오파드 울 러그',
    ES: 'Alfombra de Lana Anudada a Mano Leopardo Atlas',
    DE: 'Atlas Handgetufteter Wollteppich Leopardenmuster',
    IT: 'Tappeto Lana Taſtuato a Mano Leopardo Atlas',
    PT: 'Tapete Lã Feito à Mão Leopardo Atlas',
    AR: 'سجادة صوف محبوكة يدوياً بنقشة النمر أطلس',
    HI: 'एटलस हैंड-टफ्टेड लेपर्ड ऊनी गलीचा',
  },
  p25: {
    JA: 'バーン ロゼット レオパード シルク テーブルランナー',
    ZH: 'Baan Rosette 手织泰丝豹纹桌旗',
    KO: '반 로제트 레오파드 실크 테이블 러너',
    ES: 'Camino de Mesa en Seda Leopardo Baan Rosette',
    DE: 'Baan Rosette Seiden-Tischläufer Leopardenprint',
    IT: 'Runner da Tavola Seta Leopardo Baan Rosette',
    PT: 'Caminho de Mesa Seda Leopardo Baan Rosette',
    AR: 'مفرش طاولة حريري منسوج بنقشة النمر',
    HI: 'बान रोज़ेट लेपर्ड सिल्क टेबल रनर',
  },
  p26: {
    JA: 'ジュニア サファリ レオパード キルティング ミニバックパック',
    ZH: '少年探险家豹纹绗缝迷你双肩包',
    KO: '주니어 사파리 레오파드 퀼팅 미니 백팩',
    ES: 'Mochila Infantil Acolchada Leopardo Junior Safari',
    DE: 'Junior Safari Stepp-Rucksack Leopardenprint',
    IT: 'Zainetto Trapuntato Bambini Leopardo Junior Safari',
    PT: 'Mochila Infantil Matelassê Leopardo Safari',
    AR: 'حقيبة ظهر صغيرة مبطنة للأطفال بنقشة النمر',
    HI: 'जूनियर सफारी लेपर्ड क्विल्टेड मिनी बैकपैक',
  },
  p27: {
    JA: 'ベビーカブ レオパード オーガニックコットン ロンパース',
    ZH: '萌豹有机纯棉婴儿连体衣',
    KO: '베이비 컵 레오파드 오가닉 코튼 롬퍼',
    ES: 'Pelele Bebé Algodón Orgánico Leopardo',
    DE: 'Baby-Strampler Bio-Baumwolle Leopardenprint',
    IT: 'Tutina Neonato Cotone Bio Leopardo',
    PT: 'Macacão Bebê Algodão Orgânico Leopardo',
    AR: 'رومبر أطفال من القطن العضوي بنقشة النمر',
    HI: 'बेबी कब लेपर्ड ऑर्गेनिक कॉटन रॉम्पर',
  },
  p28: {
    JA: 'プティ レオパード ベルベット メリージェーン キッズシューズ',
    ZH: '小小豹纹丝绒玛丽珍童鞋',
    KO: '쁘띠 레오파드 벨벳 메리제인 키즈 슈즈',
    ES: 'Merceditas Infantiles Terciopelo Leopardo',
    DE: 'Petite Samt-Mary-Janes Leopardenprint für Kinder',
    IT: 'Ballerine Mary Jane Velluto Leopardo Bambina',
    PT: 'Sapatilha Boneca Veludo Leopardo Infantil',
    AR: 'حذاء ماري جين مخملي للأطفال بنقشة النمر',
    HI: 'पेटिट लेपर्ड मखमल मैरी जेन किड्स जूते',
  },
  p29: {
    JA: 'ミニ ガーディアン レオパード リバーシブル バケットハット',
    ZH: '小小守护者双面豹纹儿童渔夫帽',
    KO: '미니 가디언 레오파드 양면 버킷햇',
    ES: 'Gorro Pescador Reversible Infantil Leopardo',
    DE: 'Mini-Wächter Wendehut Leopardenmuster',
    IT: 'Cappello Pescatore Reversibile Bambini Leopardo',
    PT: 'Chapéu Bucket Dupla Face Infantil Leopardo',
    AR: 'قبعة دلو بوجهين للأطفال بنقشة النمر',
    HI: 'मिनी गार्जियन लेपर्ड रिवर्सिबल बकेट हैट',
  },
  p30: {
    JA: 'リヴィエラ レオパード べっ甲アセテート サングラス',
    ZH: '蔚蓝海岸豹纹玳瑁醋酸纤维太阳镜',
    KO: '리비에라 레오파드 토터스쉘 아세테이트 선글라스',
    ES: 'Gafas de Sol Acetato Carey Leopardo Riviera',
    DE: 'Riviera Sonnenbrille Schildpatt-Acetat Leopardenlook',
    IT: 'Occhiali da Sole Acetato Tartaruga Leopardo Riviera',
    PT: 'Óculos de Sol Acetato Tartaruga Leopardo Riviera',
    AR: 'نظارات شمسية بنقشة النمر السلحفاة ريفييرا',
    HI: 'रिविएरा लेपर्ड टॉर्टॉयज़शेल धूप का चश्मा',
  },
  p31: {
    JA: 'ヴェルサイユ レオパード カーフスキン ゴールドバックル ベルト',
    ZH: '凡尔赛豹纹小牛皮黄铜扣腰带',
    KO: '베르사유 레오파드 카프스킨 골드 버클 벨트',
    ES: 'Cinturón Piel Leopardo Hebilla Dorada Versalles',
    DE: 'Versailles Kalbsledergürtel Goldschnalle Leopardenprint',
    IT: 'Cintura Vitello Leopardo Fibbia Oro Versailles',
    PT: 'Cinto Couro Leopardo Fivela Dourada Versalhes',
    AR: 'حزام جلد بنقشة النمر بإبزيم ذهبي فرساي',
    HI: 'वर्साय लेपर्ड काफस्किन गोल्ड-बकल बेल्ट',
  },
  p32: {
    JA: 'モンマルトル レオパード カシミヤ アトリエ ベレー帽',
    ZH: '蒙马特苏格兰羊绒豹纹贝雷帽',
    KO: '몽마르트르 레오파드 캐시미어 베레모',
    ES: 'Boina de Cachemir Leopardo Montmartre',
    DE: 'Montmartre Kaschmir-Barett Leopardenmuster',
    IT: 'Basco in Cashmere Leopardo Montmartre',
    PT: 'Boina Cashmere Leopardo Montmartre',
    AR: 'قبعة بيريه كشمير بنقشة النمر مونمارتر',
    HI: 'मोंटमार्ट्रे लेपर्ड कश्मीरी बेरेट टोपी',
  },
  p33: {
    JA: 'シルクサンクチュアリ レオパード アイマスク＆シュシュ セット',
    ZH: '丝绸圣殿豹纹真丝眼罩发圈礼盒',
    KO: '실크 생추어리 레오파드 수면 안대 & 스크런치 세트',
    ES: 'Set Antifaz y Coleteros Seda Leopardo',
    DE: 'Seiden-Schlafmaske & Haargummi Set Leopardenprint',
    IT: 'Set Mascherina Notte & Elastici Seta Leopardo',
    PT: 'Kit Máscara de Dormir e Scrunchies Seda Leopardo',
    AR: 'طقم قناع نوم وربطات شعر حريرية بنقشة النمر',
    HI: 'सिल्क सैंक्चुअरी लेपर्ड स्लीप मास्क व स्क्रंची सेट',
  },
  p34: {
    JA: 'ジャイプール ハンドエナメル レオパード カフブレスレット',
    ZH: '斋浦尔手工珐琅豹纹金色手镯',
    KO: '자이푸르 핸드 에나멜 레오파드 커프 브레이슬릿',
    ES: 'Brazalete Esmaltado a Mano Leopardo Jaipur',
    DE: 'Jaipur Handemaillierter Armreif Leopardenprint',
    IT: 'Bracciale Rigido Smaltato a Mano Leopardo Jaipur',
    PT: 'Bracelete Esmaltado à Mão Leopardo Jaipur',
    AR: 'سوار مطلي بالمينا يدوياً بنقشة النمر جايبور',
    HI: 'जयपुर हस्तनिर्मित एनामेल लेपर्ड कफ ब्रेसलेट',
  },
  p35: {
    JA: '1968年 ミラノ ヴィンテージ レオパード シルク レインコート',
    ZH: '1968年米兰复古豹纹真丝塔夫绸风衣',
    KO: '1968 밀라노 빈티지 레오파드 실크 레인코트',
    ES: 'Gabardina Vintage Seda Leopardo Milán 1968',
    DE: '1968 Mailand Vintage Seiden-Regenmantel Leopardenprint',
    IT: 'Impermeabile Vintage Seta Leopardo Milano 1968',
    PT: 'Capa Chuva Vintage Seda Leopardo Milão 1968',
    AR: 'معطف مطر حريري فينتاج بنقشة النمر ميلانو 1968',
    HI: '1968 मिलान विंटेज लेपर्ड सिल्क रेनकोट',
  },
  p36: {
    JA: '1982年 パリ・オペラ座 レオパード ビーズ刺繍クラッチ',
    ZH: '1982年巴黎歌剧院珠绣豹纹晚宴手包',
    KO: '1982 파리 오페라 레오파드 비즈 클러치',
    ES: 'Clutch Bordado en Pedrería Leopardo París 1982',
    DE: '1982 Paris Oper Perlenbestickte Leoparden-Clutch',
    IT: 'Clutch Ricamata a Perline Leopardo Parigi 1982',
    PT: 'Clutch Bordada Pedraria Leopardo Paris 1982',
    AR: 'حقيبة سهرة مطرزة بالخرز بنقشة النمر باريس 1982',
    HI: '1982 पेरिस ओपेरा लेपर्ड बीडेड क्लच',
  },
  p37: {
    JA: '1979年 バンコク 手織り レオパード シルクショール',
    ZH: '1979年曼谷手工扎染丝绸豹纹披肩',
    KO: '1979 방콕 수직 레오파드 실크 숄',
    ES: 'Chal Tejido a Mano Seda Leopardo Bangkok 1979',
    DE: '1979 Bangkok Handgewebter Seidenschal Leopardenprint',
    IT: 'Sciallo Tessuto a Mano Seta Leopardo Bangkok 1979',
    PT: 'Xale Seda Feito à Mão Leopardo Bangkok 1979',
    AR: 'شال حريري منسوج يدوياً بنقشة النمر بانكوك 1979',
    HI: '1979 बैंकॉक हैंडलूम लेपर्ड सिल्क शॉल',
  },
  p38: {
    JA: '1991年 コートダジュール ヴィンテージ レオパード シルクスカーフ',
    ZH: '1991年蔚蓝海岸古董库存豹纹真丝头巾',
    KO: '1991 코트다쥐르 빈티지 레오파드 실크 스카프',
    ES: 'Pañuelo Vintage Seda Leopardo Costa Azul 1991',
    DE: '1991 Côte d’Azur Vintage Seidentuch Leopardenprint',
    IT: 'Foulard Vintage Seta Leopardo Costa Azzurra 1991',
    PT: 'Lenço Vintage Seda Leopardo Côte d’Azur 1991',
    AR: 'وشاح حرير فينتاج بنقشة النمر كوت دازور 1991',
    HI: '1991 कोट डी’अज़ूर विंटेज लेपर्ड सिल्क हेडस्कार्फ़',
  },
};

const DESCRIPTION_TEMPLATE_BY_LANG: Record<
  ExtraLang,
  (category: string, origin: string, title: string) => string
> = {
  JA: (_cat, origin, title) =>
    `${origin}のアトリエで熟練職人が仕立てた100%レオパード柄のラグジュアリーアイテム「${title}」。売上の3%は野生ヒョウ保護基金へ寄付されます。`,
  ZH: (_cat, origin, title) =>
    `由 ${origin} 合作工坊匠心打造的 100% 豹纹奢华臻品「${title}」，天然染色工艺搭配典藏质感，每笔订单将捐赠 3% 用于野生豹保育。`,
  KO: (_cat, origin, title) =>
    `${origin} 아틀리에 장인이 제작한 100% 레오파드 프린트 럭셔리 피스 ‘${title}’. 구매 금액의 3%가 야생 표범 보호 기금에 전달됩니다.`,
  ES: (_cat, origin, title) =>
    `Pieza de lujo 100% estampado leopardo elaborada artesanalmente en ${origin}: ${title}. El 3% de cada compra apoya directamente al Fondo de Preservación del Leopardo.`,
  DE: (_cat, origin, title) =>
    `Handgefertigtes Luxusstück im 100% Leopardenprint aus unserem Atelier in ${origin}: ${title}. 3% jedes Einkaufs fließen in den Wildleoparden-Schutzfonds.`,
  IT: (_cat, origin, title) =>
    `Creazione di lusso 100% stampa leopardo realizzata artigianalmente a ${origin}: ${title}. Il 3% di ogni ordine sostiene la tutela dei leopardi selvatici.`,
  PT: (_cat, origin, title) =>
    `Peça de luxo 100% estampa leopardo confeccionada artesanalmente em ${origin}: ${title}. 3% de cada venda apoia o Fundo de Preservação do Leopardo.`,
  AR: (_cat, origin, title) =>
    `قطعة فاخرة بنقشة النمر بنسبة 100% مصنوعة بحرفية في مشغل ${origin}: ${title}. يُخصص 3% من كل عملية شراء لصندوق حماية النمور البرية.`,
  HI: (_cat, origin, title) =>
    `${origin} के कारीगरों द्वारा तैयार 100% लेपर्ड प्रिंट लक्ज़री कृति '${title}'। प्रत्येक खरीदारी का 3% जंगली तेंदुआ संरक्षण कोष में जाता है।`,
};

const GLOSSARY_TERMS: Record<ExtraLang, Record<string, string>> = {
  JA: {
    leopard: 'レオパード',
    silk: 'シルク',
    cashmere: 'カシミヤ',
    velvet: 'ベルベット',
    leather: 'レザー',
    coat: 'コート',
    bag: 'バッグ',
    scarf: 'スカーフ',
    dress: 'ドレス',
    shoes: 'シューズ',
  },
  ZH: {
    leopard: '豹纹',
    silk: '真丝',
    cashmere: '羊绒',
    velvet: '丝绒',
    leather: '皮革',
    coat: '大衣',
    bag: '手袋',
    scarf: '丝巾',
    dress: '连衣裙',
    shoes: '鞋履',
  },
  KO: {
    leopard: '레오파드',
    silk: '실크',
    cashmere: '캐시미어',
    velvet: '벨벳',
    leather: '가죽',
    coat: '코트',
    bag: '가방',
    scarf: '스카프',
    dress: '드레스',
    shoes: '슈즈',
  },
  ES: {
    leopard: 'Leopardo',
    silk: 'Seda',
    cashmere: 'Cachemir',
    velvet: 'Terciopelo',
    leather: 'Piel',
    coat: 'Abrigo',
    bag: 'Bolso',
    scarf: 'Pañuelo',
    dress: 'Vestido',
    shoes: 'Zapatos',
  },
  DE: {
    leopard: 'Leopardenprint',
    silk: 'Seide',
    cashmere: 'Kaschmir',
    velvet: 'Samt',
    leather: 'Leder',
    coat: 'Mantel',
    bag: 'Tasche',
    scarf: 'Seidentuch',
    dress: 'Kleid',
    shoes: 'Schuhe',
  },
  IT: {
    leopard: 'Leopardo',
    silk: 'Seta',
    cashmere: 'Cashmere',
    velvet: 'Velluto',
    leather: 'Pelle',
    coat: 'Cappotto',
    bag: 'Borsa',
    scarf: 'Foulard',
    dress: 'Abito',
    shoes: 'Scarpe',
  },
  PT: {
    leopard: 'Leopardo',
    silk: 'Seda',
    cashmere: 'Cashmere',
    velvet: 'Veludo',
    leather: 'Couro',
    coat: 'Casaco',
    bag: 'Bolsa',
    scarf: 'Lenço',
    dress: 'Vestido',
    shoes: 'Sapatos',
  },
  AR: {
    leopard: 'بنقشة النمر',
    silk: 'حرير',
    cashmere: 'كشمير',
    velvet: 'مخمل',
    leather: 'جلد',
    coat: 'معطف',
    bag: 'حقيبة',
    scarf: 'وشاح',
    dress: 'فستان',
    shoes: 'أحذية',
  },
  HI: {
    leopard: 'लेपर्ड',
    silk: 'सिल्क',
    cashmere: 'कश्मीरी',
    velvet: 'मखमल',
    leather: 'चमड़ा',
    coat: 'कोट',
    bag: 'बैग',
    scarf: 'स्कार्फ़',
    dress: 'ड्रेस',
    shoes: 'जूते',
  },
};

function autoTranslateCustomTitle(titleEn: string, lang: ExtraLang): string {
  const glossary = GLOSSARY_TERMS[lang];
  let out = titleEn;
  for (const [eng, translated] of Object.entries(glossary)) {
    out = out.replace(new RegExp(`\\b${eng}\\b`, 'gi'), translated);
  }
  return out;
}

export function getLocalizedProductCopy(
  product: Pick<
    ProductRecord,
    | 'id'
    | 'category'
    | 'origin'
    | 'title_en'
    | 'title_th'
    | 'title_fr'
    | 'description_en'
    | 'description_th'
    | 'description_fr'
  >,
  lang: Lang
): LocalizedProductCopy {
  if (lang === 'EN') {
    return { title: product.title_en, description: product.description_en };
  }
  if (lang === 'TH') {
    return {
      title: product.title_th || product.title_en,
      description: product.description_th || product.description_en,
    };
  }
  if (lang === 'FR') {
    return {
      title: product.title_fr || product.title_en,
      description: product.description_fr || product.description_en,
    };
  }

  const localizedTitle =
    CURATED_PRODUCT_LOCALES[product.id]?.[lang] ||
    autoTranslateCustomTitle(product.title_en, lang);

  return {
    title: localizedTitle,
    description: DESCRIPTION_TEMPLATE_BY_LANG[lang](
      product.category,
      product.origin,
      localizedTitle
    ),
  };
}
