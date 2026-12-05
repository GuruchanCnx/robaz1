export type Lang =
  | 'EN'
  | 'TH'
  | 'FR'
  | 'JA'
  | 'ZH'
  | 'KO'
  | 'ES'
  | 'DE'
  | 'IT'
  | 'PT'
  | 'AR'
  | 'HI';

export const ALL_LANGS: readonly Lang[] = [
  'EN',
  'TH',
  'FR',
  'JA',
  'ZH',
  'KO',
  'ES',
  'DE',
  'IT',
  'PT',
  'AR',
  'HI',
] as const;

export interface LanguageOption {
  code: Lang;
  label: string;
  nativeName: string;
  region: string;
  dir: 'ltr' | 'rtl';
  prefixes: string[];
}

export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  { code: 'EN', label: 'English', nativeName: 'English', region: 'Global', dir: 'ltr', prefixes: ['en'] },
  { code: 'TH', label: 'Thai', nativeName: 'ไทย', region: 'Thailand', dir: 'ltr', prefixes: ['th'] },
  { code: 'FR', label: 'French', nativeName: 'Français', region: 'France', dir: 'ltr', prefixes: ['fr'] },
  { code: 'JA', label: 'Japanese', nativeName: '日本語', region: 'Japan', dir: 'ltr', prefixes: ['ja'] },
  { code: 'ZH', label: 'Chinese', nativeName: '中文', region: 'China / Global', dir: 'ltr', prefixes: ['zh'] },
  { code: 'KO', label: 'Korean', nativeName: '한국어', region: 'South Korea', dir: 'ltr', prefixes: ['ko'] },
  { code: 'ES', label: 'Spanish', nativeName: 'Español', region: 'Spain / LatAm', dir: 'ltr', prefixes: ['es'] },
  { code: 'DE', label: 'German', nativeName: 'Deutsch', region: 'Germany / DACH', dir: 'ltr', prefixes: ['de'] },
  { code: 'IT', label: 'Italian', nativeName: 'Italiano', region: 'Italy', dir: 'ltr', prefixes: ['it'] },
  { code: 'PT', label: 'Portuguese', nativeName: 'Português', region: 'Brazil / Portugal', dir: 'ltr', prefixes: ['pt'] },
  { code: 'AR', label: 'Arabic', nativeName: 'العربية', region: 'MENA', dir: 'rtl', prefixes: ['ar'] },
  { code: 'HI', label: 'Hindi', nativeName: 'हिन्दी', region: 'India', dir: 'ltr', prefixes: ['hi'] },
] as const;

export function isSupportedLang(value: string): value is Lang {
  return (ALL_LANGS as readonly string[]).includes(value);
}

export function getLanguageMeta(lang: Lang): LanguageOption {
  return SUPPORTED_LANGUAGES.find((l) => l.code === lang) || SUPPORTED_LANGUAGES[0];
}

export function detectBrowserLanguage(): Lang {
  if (typeof navigator === 'undefined') return 'EN';
  const candidates = Array.isArray(navigator.languages) && navigator.languages.length > 0
    ? navigator.languages
    : [navigator.language];

  for (const raw of candidates) {
    const lower = String(raw || '').toLowerCase();
    const base = lower.split('-')[0];
    const match = SUPPORTED_LANGUAGES.find((opt) => opt.prefixes.includes(base));
    if (match) return match.code;
  }
  return 'EN';
}

export type CategorySlug =
  | 'all'
  | 'apparel'
  | 'bags'
  | 'shoes'
  | 'home'
  | 'kids'
  | 'accessories'
  | 'vintage';

export interface TranslationBundle {
  nav: {
    marketplace: string;
    impact: string;
    kids: string;
    about: string;
    bag: string;
    wishlist: string;
    orders: string;
    top: string;
    duoOn: string;
    duoOff: string;
  };
  hero: {
    eyebrow: string;
    title: string;
    titleAccent: string;
    subtitle: string;
    cta: string;
    cta2: string;
    stats: [string, string, string];
  };
  categories: Record<CategorySlug, string>;
  product: {
    addToBag: string;
    details: string;
    origin: string;
    impact: string;
    limited: string;
    soldOut: string;
    view: string;
  };
  cart: {
    title: string;
    empty: string;
    subtotal: string;
    donation: string;
    total: string;
    checkout: string;
    continue: string;
    remove: string;
  };
  impact: {
    title: string;
    subtitle: string;
    totalDonated: string;
    leopards: string;
    hectares: string;
    ateliers: string;
  };
  kids: {
    title: string;
    subtitle: string;
    quiz: string;
    badges: string;
    missions: string;
  };
  footer: {
    tagline: string;
    rights: string;
  };
}

export const translations: Record<Lang, TranslationBundle> = {
  EN: {
    nav: {
      marketplace: 'Marketplace',
      impact: 'Impact',
      kids: 'Kids Safari',
      about: 'Maison',
      bag: 'Bag',
      wishlist: 'Wishlist',
      orders: 'Orders',
      top: 'Top',
      duoOn: 'Duo Split',
      duoOff: 'Grid',
    },
    hero: {
      eyebrow: 'Maison Rosette • Since 2019 • Bangkok — Paris',
      title: "The World's Only",
      titleAccent: 'Leopard Atelier',
      subtitle:
        'Curated 100% leopard-print luxury from 47 ateliers worldwide. Every purchase protects wild leopards — 3% to the Leopard Preservation Fund.',
      cta: 'Enter Bazaar',
      cta2: 'Our Impact',
      stats: ['Ateliers', 'Countries', 'Leopards Protected'],
    },
    categories: {
      all: 'All Ateliers',
      apparel: 'Apparel',
      bags: 'Bags & Leather',
      shoes: 'Footwear',
      home: 'Maison Home',
      kids: 'Petite Rosette',
      accessories: 'Accessories',
      vintage: 'Vintage Archive',
    },
    product: {
      addToBag: 'Add to Bag',
      details: 'Details',
      origin: 'Atelier',
      impact: '3% to conservation',
      limited: 'Limited Edition',
      soldOut: 'Sold Out',
      view: 'View Atelier',
    },
    cart: {
      title: 'Your Bag',
      empty: 'Your bag is empty',
      subtotal: 'Subtotal',
      donation: 'Leopard Fund (3%)',
      total: 'Total',
      checkout: 'Checkout via Shopify',
      continue: 'Continue Shopping',
      remove: 'Remove',
    },
    impact: {
      title: 'Conservation Ledger',
      subtitle: 'Every rosette tells a story. Track our collective impact in real-time.',
      totalDonated: 'Total Donated',
      leopards: 'Leopards Protected',
      hectares: 'Habitat Protected',
      ateliers: 'Artisans Supported',
    },
    kids: {
      title: 'Petite Explorers Safari',
      subtitle: 'Learn, play, and earn your Leopard Guardian badges!',
      quiz: 'Daily Quiz',
      badges: 'My Badges',
      missions: 'Missions',
    },
    footer: {
      tagline: 'Luxury with Purpose',
      rights: '© 2026 Rosette Bazaar. All rights reserved. Crafted for wild beauty.',
    },
  },
  TH: {
    nav: {
      marketplace: 'ตลาด',
      impact: 'ผลกระทบ',
      kids: 'ซาฟารีเด็ก',
      about: 'เกี่ยวกับเรา',
      bag: 'กระเป๋า',
      wishlist: 'รายการโปรด',
      orders: 'คำสั่งซื้อ',
      top: 'ขึ้นบนสุด',
      duoOn: 'มุมมองคู่',
      duoOff: 'ตาราง',
    },
    hero: {
      eyebrow: 'เมซง โรเซตต์ • ตั้งแต่ 2019 • กรุงเทพ — ปารีส',
      title: 'ห้องเสื้อลายเสือดาว',
      titleAccent: 'หนึ่งเดียวในโลก',
      subtitle:
        'สินค้าลักชัวรีลายเสือดาว 100% คัดสรรจาก 47 อะเทลิเยร์ทั่วโลก ทุกการซื้อช่วยปกป้องเสือดาวป่า — 3% สมทบทุนอนุรักษ์เสือดาว',
      cta: 'เข้าสู่ตลาด',
      cta2: 'ผลกระทบของเรา',
      stats: ['อเตลิเยร์', 'ประเทศ', 'เสือดาวที่ได้รับการปกป้อง'],
    },
    categories: {
      all: 'อเตลิเยร์ทั้งหมด',
      apparel: 'เครื่องแต่งกาย',
      bags: 'กระเป๋าและเครื่องหนัง',
      shoes: 'รองเท้า',
      home: 'ของตกแต่งบ้าน',
      kids: 'เพทิท โรเซตต์',
      accessories: 'เครื่องประดับ',
      vintage: 'วินเทจ',
    },
    product: {
      addToBag: 'ใส่กระเป๋า',
      details: 'รายละเอียด',
      origin: 'อเตลิเยร์',
      impact: '3% เพื่อการอนุรักษ์',
      limited: 'รุ่นลิมิเต็ด',
      soldOut: 'หมดแล้ว',
      view: 'ดูอเตลิเยร์',
    },
    cart: {
      title: 'กระเป๋าของคุณ',
      empty: 'กระเป๋าของคุณว่างเปล่า',
      subtotal: 'ยอดรวม',
      donation: 'กองทุนเสือดาว (3%)',
      total: 'รวมทั้งหมด',
      checkout: 'ชำระเงินผ่าน Shopify',
      continue: 'เลือกซื้อต่อ',
      remove: 'ลบ',
    },
    impact: {
      title: 'บันทึกการอนุรักษ์',
      subtitle: 'ทุกลายจุดมีความหมาย ติดตามผลกระทบร่วมกันแบบเรียลไทม์',
      totalDonated: 'บริจาคทั้งหมด',
      leopards: 'เสือดาวที่ได้รับการปกป้อง',
      hectares: 'ที่อยู่อาศัยที่ได้รับการปกป้อง',
      ateliers: 'ช่างฝีมือที่ได้รับการสนับสนุน',
    },
    kids: {
      title: 'ซาฟารีนักสำรวจตัวน้อย',
      subtitle: 'เรียนรู้ เล่น และรับเหรียญผู้พิทักษ์เสือดาว!',
      quiz: 'ควิซประจำวัน',
      badges: 'เหรียญของฉัน',
      missions: 'ภารกิจ',
    },
    footer: {
      tagline: 'ความหรูหราที่มีความหมาย',
      rights: '© 2026 โรเซตต์ บาซาร์ สงวนลิขสิทธิ์ ความงามแห่งป่า',
    },
  },
  FR: {
    nav: {
      marketplace: 'Marché',
      impact: 'Impact',
      kids: 'Safari Enfants',
      about: 'Maison',
      bag: 'Panier',
      wishlist: 'Favoris',
      orders: 'Commandes',
      top: 'Haut',
      duoOn: 'Vue Duo',
      duoOff: 'Grille',
    },
    hero: {
      eyebrow: 'Maison Rosette • Depuis 2019 • Bangkok — Paris',
      title: 'Le Seul Atelier',
      titleAccent: 'Léopard au Monde',
      subtitle:
        'Luxe 100% imprimé léopard issu de 47 ateliers mondiaux. Chaque achat protège les léopards sauvages — 3% au Fonds de Préservation.',
      cta: 'Entrer au Bazar',
      cta2: 'Notre Impact',
      stats: ['Ateliers', 'Pays', 'Léopards Protégés'],
    },
    categories: {
      all: 'Tous les Ateliers',
      apparel: 'Prêt-à-Porter',
      bags: 'Maroquinerie',
      shoes: 'Chaussures',
      home: 'Maison',
      kids: 'Petite Rosette',
      accessories: 'Accessoires',
      vintage: 'Archive Vintage',
    },
    product: {
      addToBag: 'Ajouter au Panier',
      details: 'Détails',
      origin: 'Atelier',
      impact: '3% pour la conservation',
      limited: 'Édition Limitée',
      soldOut: 'Épuisé',
      view: "Voir l'Atelier",
    },
    cart: {
      title: 'Votre Panier',
      empty: 'Votre panier est vide',
      subtotal: 'Sous-total',
      donation: 'Fonds Léopard (3%)',
      total: 'Total',
      checkout: 'Payer via Shopify',
      continue: 'Continuer vos achats',
      remove: 'Retirer',
    },
    impact: {
      title: 'Registre de Conservation',
      subtitle: 'Chaque rosette raconte une histoire. Suivez notre impact collectif en temps réel.',
      totalDonated: 'Total des Dons',
      leopards: 'Léopards Protégés',
      hectares: 'Habitat Protégé',
      ateliers: 'Artisans Soutenus',
    },
    kids: {
      title: 'Safari Petits Explorateurs',
      subtitle: 'Apprenez, jouez et gagnez vos badges Gardiens du Léopard !',
      quiz: 'Quiz du Jour',
      badges: 'Mes Badges',
      missions: 'Missions',
    },
    footer: {
      tagline: 'Le Luxe avec un But',
      rights: '© 2026 Rosette Bazaar. Tous droits réservés. Créé pour la beauté sauvage.',
    },
  },
  JA: {
    nav: {
      marketplace: 'マーケット',
      impact: '保護活動',
      kids: 'キッズサファリ',
      about: 'メゾン',
      bag: 'バッグ',
      wishlist: 'お気に入り',
      orders: '注文履歴',
      top: 'トップへ',
      duoOn: 'デュオ表示',
      duoOff: 'グリッド',
    },
    hero: {
      eyebrow: 'メゾン ロゼット • 2019年創業 • バンコク — パリ',
      title: '世界唯一の',
      titleAccent: 'レオパード・アトリエ',
      subtitle:
        '世界47のアトリエが手がける100%レオパード柄ラグジュアリー。売上の3%が野生ヒョウ保護基金へ寄付されます。',
      cta: 'バザールへ',
      cta2: '保護実績を見る',
      stats: ['アトリエ', 'カ国', '保護されたヒョウ'],
    },
    categories: {
      all: 'すべて',
      apparel: 'アパレル',
      bags: 'バッグ・革製品',
      shoes: 'シューズ',
      home: 'メゾンホーム',
      kids: 'キッズ',
      accessories: 'アクセサリー',
      vintage: 'ヴィンテージ',
    },
    product: {
      addToBag: 'バッグに追加',
      details: '詳細',
      origin: 'アトリエ',
      impact: '3%を保護活動へ',
      limited: '限定品',
      soldOut: '在庫切れ',
      view: '詳細を見る',
    },
    cart: {
      title: 'ショッピングバッグ',
      empty: 'バッグは空です',
      subtotal: '小計',
      donation: 'ヒョウ保護基金 (3%)',
      total: '合計',
      checkout: 'Shopifyで決済',
      continue: '買い物を続ける',
      remove: '削除',
    },
    impact: {
      title: '野生動物保護台帳',
      subtitle: 'すべてのロゼット柄が物語を紡ぎます。リアルタイムで貢献額を確認できます。',
      totalDonated: '累計寄付額',
      leopards: '保護されたヒョウ',
      hectares: '保護生息地',
      ateliers: '支援する職人',
    },
    kids: {
      title: 'キッズ・エクスプローラー',
      subtitle: 'ヒョウの生態を学んで守護バッジを集めよう！',
      quiz: '今日のクイズ',
      badges: '獲得バッジ',
      missions: 'ミッション',
    },
    footer: {
      tagline: '目的あるラグジュアリー',
      rights: '© 2026 Rosette Bazaar. 無断転載禁止。野生の美のために。',
    },
  },
  ZH: {
    nav: {
      marketplace: '精品市集',
      impact: '保育贡献',
      kids: '童趣探索',
      about: '品牌故事',
      bag: '购物袋',
      wishlist: '心愿单',
      orders: '我的订单',
      top: '顶部',
      duoOn: '双栏视图',
      duoOff: '网格',
    },
    hero: {
      eyebrow: 'Rosette 工坊 • 始于 2019 • 曼谷 — 巴黎',
      title: '全球唯一的',
      titleAccent: '豹纹奢华工坊',
      subtitle:
        '严选全球 47 家工坊的 100% 豹纹臻品。每笔订单捐赠 3% 至野生豹保育基金。',
      cta: '探索市集',
      cta2: '保育成果',
      stats: ['合作工坊', '覆盖国家', '受保护野豹'],
    },
    categories: {
      all: '全部系列',
      apparel: '高级成衣',
      bags: '手袋皮具',
      shoes: '奢华鞋履',
      home: '家居臻品',
      kids: '童装系列',
      accessories: '配饰丝巾',
      vintage: '典藏复古',
    },
    product: {
      addToBag: '加入购物袋',
      details: '商品详情',
      origin: '工坊产地',
      impact: '3% 用于野生豹保育',
      limited: '限量版',
      soldOut: '已售罄',
      view: '查看详情',
    },
    cart: {
      title: '您的购物袋',
      empty: '购物袋暂无商品',
      subtotal: '小计',
      donation: '野生豹基金 (3%)',
      total: '总计',
      checkout: '通过 Shopify 结账',
      continue: '继续选购',
      remove: '移除',
    },
    impact: {
      title: '保育透明度账本',
      subtitle: '每一处玫瑰斑纹都承载守护承诺，实时追踪我们的共同贡献。',
      totalDonated: '累计捐赠',
      leopards: '受保护野生豹',
      hectares: '受保护栖息地',
      ateliers: '支持的匠人',
    },
    kids: {
      title: '小小守护者探索营',
      subtitle: '趣味学习与问答，赢取野生豹守护徽章！',
      quiz: '每日问答',
      badges: '我的徽章',
      missions: '探索任务',
    },
    footer: {
      tagline: '赋予奢华以使命',
      rights: '© 2026 Rosette Bazaar. 保留所有权利。为自然野性之美而生。',
    },
  },
  KO: {
    nav: {
      marketplace: '마켓플레이스',
      impact: '보존 활동',
      kids: '키즈 사파리',
      about: '메종',
      bag: '쇼핑백',
      wishlist: '위시리스트',
      orders: '주문 내역',
      top: '맨 위로',
      duoOn: '듀오 보기',
      duoOff: '그리드',
    },
    hero: {
      eyebrow: '메종 로제트 • 2019년 설립 • 방콕 — 파리',
      title: '세계 유일의',
      titleAccent: '레오파드 아틀리에',
      subtitle:
        '전 세계 47개 아틀리에에서 엄선한 100% 레오파드 프린트 럭셔리. 구매 금액의 3%가 야생 표범 보호 기금에 기부됩니다.',
      cta: '바자르 입장',
      cta2: '보존 성과',
      stats: ['아틀리에', '국가', '보호된 표범'],
    },
    categories: {
      all: '전체 보기',
      apparel: '의류',
      bags: '가방 & 가죽',
      shoes: '슈즈',
      home: '메종 홈',
      kids: '키즈',
      accessories: '액세서리',
      vintage: '빈티지 아카이브',
    },
    product: {
      addToBag: '쇼핑백에 담기',
      details: '상세 정보',
      origin: '아틀리에',
      impact: '3% 보존 기금 기부',
      limited: '리미티드 에디션',
      soldOut: '품절',
      view: '자세히 보기',
    },
    cart: {
      title: '장바구니',
      empty: '장바구니가 비어 있습니다',
      subtotal: '소계',
      donation: '표범 보호 기금 (3%)',
      total: '총액',
      checkout: 'Shopify로 결제',
      continue: '쇼핑 계속하기',
      remove: '삭제',
    },
    impact: {
      title: '자연 보존 원장',
      subtitle: '모든 로제트 문양에 담긴 이야기. 실시간 보호 기여도를 확인하세요.',
      totalDonated: '총 기부액',
      leopards: '보호된 표범',
      hectares: '보호 서식지',
      ateliers: '후원 장인',
    },
    kids: {
      title: '어린이 탐험대 사파리',
      subtitle: '배우고 즐기며 표범 수호자 배지를 획득하세요!',
      quiz: '오늘의 퀴즈',
      badges: '내 배지',
      missions: '미션',
    },
    footer: {
      tagline: '가치 있는 럭셔리',
      rights: '© 2026 Rosette Bazaar. All rights reserved.',
    },
  },
  ES: {
    nav: {
      marketplace: 'Mercado',
      impact: 'Impacto',
      kids: 'Safari Infantil',
      about: 'Maison',
      bag: 'Bolsa',
      wishlist: 'Favoritos',
      orders: 'Pedidos',
      top: 'Subir',
      duoOn: 'Vista Dúo',
      duoOff: 'Cuadrícula',
    },
    hero: {
      eyebrow: 'Maison Rosette • Desde 2019 • Bangkok — París',
      title: 'El Único Atelier',
      titleAccent: 'Leopardo del Mundo',
      subtitle:
        'Lujo 100% estampado leopardo de 47 talleres en el mundo. Cada compra protege leopardos salvajes — 3% al Fondo de Preservación.',
      cta: 'Entrar al Bazar',
      cta2: 'Nuestro Impacto',
      stats: ['Talleres', 'Países', 'Leopardos Protegidos'],
    },
    categories: {
      all: 'Todos los Talleres',
      apparel: 'Ropa',
      bags: 'Bolsos y Piel',
      shoes: 'Calzado',
      home: 'Hogar',
      kids: 'Petite Rosette',
      accessories: 'Accesorios',
      vintage: 'Archivo Vintage',
    },
    product: {
      addToBag: 'Añadir a la Bolsa',
      details: 'Detalles',
      origin: 'Atelier',
      impact: '3% para conservación',
      limited: 'Edición Limitada',
      soldOut: 'Agotado',
      view: 'Ver Pieza',
    },
    cart: {
      title: 'Tu Bolsa',
      empty: 'Tu bolsa está vacía',
      subtotal: 'Subtotal',
      donation: 'Fondo Leopardo (3%)',
      total: 'Total',
      checkout: 'Pagar con Shopify',
      continue: 'Seguir Comprando',
      remove: 'Eliminar',
    },
    impact: {
      title: 'Registro de Conservación',
      subtitle: 'Cada roseta cuenta una historia. Sigue nuestro impacto colectivo en tiempo real.',
      totalDonated: 'Total Donado',
      leopards: 'Leopardos Protegidos',
      hectares: 'Hábitat Protegido',
      ateliers: 'Artesanos Apoyados',
    },
    kids: {
      title: 'Safari Pequeños Exploradores',
      subtitle: '¡Aprende, juega y gana tus insignias de Guardián del Leopardo!',
      quiz: 'Quiz Diario',
      badges: 'Mis Insignias',
      missions: 'Misiones',
    },
    footer: {
      tagline: 'Lujo con Propósito',
      rights: '© 2026 Rosette Bazaar. Todos los derechos reservados.',
    },
  },
  DE: {
    nav: {
      marketplace: 'Marktplatz',
      impact: 'Wirkung',
      kids: 'Kinder-Safari',
      about: 'Maison',
      bag: 'Tasche',
      wishlist: 'Wunschliste',
      orders: 'Bestellungen',
      top: 'Nach oben',
      duoOn: 'Duo-Ansicht',
      duoOff: 'Raster',
    },
    hero: {
      eyebrow: 'Maison Rosette • Seit 2019 • Bangkok — Paris',
      title: 'Das Weltweit Einzige',
      titleAccent: 'Leoparden-Atelier',
      subtitle:
        'Kuratierter 100% Leopardenprint-Luxus aus 47 Ateliers weltweit. Jeder Kauf schützt wilde Leoparden — 3% an den Schutzfonds.',
      cta: 'Zum Basar',
      cta2: 'Unsere Wirkung',
      stats: ['Ateliers', 'Länder', 'Geschützte Leoparden'],
    },
    categories: {
      all: 'Alle Ateliers',
      apparel: 'Bekleidung',
      bags: 'Taschen & Leder',
      shoes: 'Schuhe',
      home: 'Maison Home',
      kids: 'Petite Rosette',
      accessories: 'Accessoires',
      vintage: 'Vintage-Archiv',
    },
    product: {
      addToBag: 'In die Tasche',
      details: 'Details',
      origin: 'Atelier',
      impact: '3% für Artenschutz',
      limited: 'Limitierte Edition',
      soldOut: 'Ausverkauft',
      view: 'Atelier ansehen',
    },
    cart: {
      title: 'Ihre Tasche',
      empty: 'Ihre Tasche ist leer',
      subtotal: 'Zwischensumme',
      donation: 'Leoparden-Fonds (3%)',
      total: 'Gesamt',
      checkout: 'Über Shopify bezahlen',
      continue: 'Weiter einkaufen',
      remove: 'Entfernen',
    },
    impact: {
      title: 'Naturschutz-Register',
      subtitle: 'Jede Rosette erzählt eine Geschichte. Verfolgen Sie unseren Beitrag in Echtzeit.',
      totalDonated: 'Gesamtspenden',
      leopards: 'Geschützte Leoparden',
      hectares: 'Geschützter Lebensraum',
      ateliers: 'Unterstützte Kunsthandwerker',
    },
    kids: {
      title: 'Kleine Entdecker-Safari',
      subtitle: 'Lerne, spiele und verdiene deine Leoparden-Wächter-Abzeichen!',
      quiz: 'Tagesquiz',
      badges: 'Meine Abzeichen',
      missions: 'Missionen',
    },
    footer: {
      tagline: 'Luxus mit Bestimmung',
      rights: '© 2026 Rosette Bazaar. Alle Rechte vorbehalten.',
    },
  },
  IT: {
    nav: {
      marketplace: 'Collezione',
      impact: 'Impatto',
      kids: 'Safari Bimbi',
      about: 'Maison',
      bag: 'Borsa',
      wishlist: 'Preferiti',
      orders: 'Ordini',
      top: 'Su',
      duoOn: 'Vista Duo',
      duoOff: 'Griglia',
    },
    hero: {
      eyebrow: 'Maison Rosette • Dal 2019 • Bangkok — Parigi',
      title: "L'Unico Atelier",
      titleAccent: 'Leopardo al Mondo',
      subtitle:
        'Lusso 100% stampa leopardo da 47 atelier nel mondo. Ogni acquisto protegge i leopardi selvatici — 3% al Fondo di Conservazione.',
      cta: 'Entra nel Bazar',
      cta2: 'Il Nostro Impatto',
      stats: ['Atelier', 'Paesi', 'Leopardi Protetti'],
    },
    categories: {
      all: 'Tutti gli Atelier',
      apparel: 'Abbigliamento',
      bags: 'Borse e Pelletteria',
      shoes: 'Calzature',
      home: 'Casa Maison',
      kids: 'Petite Rosette',
      accessories: 'Accessori',
      vintage: 'Archivio Vintage',
    },
    product: {
      addToBag: 'Aggiungi alla Borsa',
      details: 'Dettagli',
      origin: 'Atelier',
      impact: '3% per la conservazione',
      limited: 'Edizione Limitata',
      soldOut: 'Esaurito',
      view: 'Scopri',
    },
    cart: {
      title: 'La Tua Borsa',
      empty: 'La tua borsa è vuota',
      subtotal: 'Subtotale',
      donation: 'Fondo Leopardo (3%)',
      total: 'Totale',
      checkout: 'Paga con Shopify',
      continue: 'Continua lo shopping',
      remove: 'Rimuovi',
    },
    impact: {
      title: 'Registro di Conservazione',
      subtitle: 'Ogni rosetta racconta una storia. Segui il nostro impatto collettivo in tempo reale.',
      totalDonated: 'Totale Donato',
      leopards: 'Leopardi Protetti',
      hectares: 'Habitat Protetto',
      ateliers: 'Artigiani Sostenuti',
    },
    kids: {
      title: 'Safari Piccoli Esploratori',
      subtitle: 'Impara, gioca e conquista i tuoi badge di Guardiano del Leopardo!',
      quiz: 'Quiz del Giorno',
      badges: 'I Miei Badge',
      missions: 'Missioni',
    },
    footer: {
      tagline: 'Lusso con uno Scopo',
      rights: '© 2026 Rosette Bazaar. Tutti i diritti riservati.',
    },
  },
  PT: {
    nav: {
      marketplace: 'Catálogo',
      impact: 'Impacto',
      kids: 'Safári Kids',
      about: 'Maison',
      bag: 'Sacola',
      wishlist: 'Favoritos',
      orders: 'Pedidos',
      top: 'Topo',
      duoOn: 'Modo Duo',
      duoOff: 'Grade',
    },
    hero: {
      eyebrow: 'Maison Rosette • Desde 2019 • Bangkok — Paris',
      title: 'O Único Ateliê',
      titleAccent: 'Leopardo do Mundo',
      subtitle:
        'Luxo 100% estampa leopardo de 47 ateliês pelo mundo. Cada compra protege leopardos selvagens — 3% para o Fundo de Preservação.',
      cta: 'Explorar Bazar',
      cta2: 'Nosso Impacto',
      stats: ['Ateliês', 'Países', 'Leopardos Protegidos'],
    },
    categories: {
      all: 'Todos os Ateliês',
      apparel: 'Vestuário',
      bags: 'Bolsas e Couro',
      shoes: 'Calçados',
      home: 'Casa Maison',
      kids: 'Petite Rosette',
      accessories: 'Acessórios',
      vintage: 'Acervo Vintage',
    },
    product: {
      addToBag: 'Adicionar à Sacola',
      details: 'Detalhes',
      origin: 'Ateliê',
      impact: '3% para conservação',
      limited: 'Edição Limitada',
      soldOut: 'Esgotado',
      view: 'Ver Peça',
    },
    cart: {
      title: 'Sua Sacola',
      empty: 'Sua sacola está vazia',
      subtotal: 'Subtotal',
      donation: 'Fundo Leopardo (3%)',
      total: 'Total',
      checkout: 'Finalizar via Shopify',
      continue: 'Continuar Comprando',
      remove: 'Remover',
    },
    impact: {
      title: 'Livro de Conservação',
      subtitle: 'Cada roseta conta uma história. Acompanhe nosso impacto coletivo em tempo real.',
      totalDonated: 'Total Doado',
      leopards: 'Leopardos Protegidos',
      hectares: 'Habitat Protegido',
      ateliers: 'Artesãos Apoiados',
    },
    kids: {
      title: 'Safári Pequenos Exploradores',
      subtitle: 'Aprenda, brinque e conquiste suas medalhas de Guardião do Leopardo!',
      quiz: 'Quiz Diário',
      badges: 'Minhas Medalhas',
      missions: 'Missões',
    },
    footer: {
      tagline: 'Luxo com Propósito',
      rights: '© 2026 Rosette Bazaar. Todos os direitos reservados.',
    },
  },
  AR: {
    nav: {
      marketplace: 'المتجر',
      impact: 'الأثر البيئي',
      kids: 'سفاري الأطفال',
      about: 'الدار',
      bag: 'الحقيبة',
      wishlist: 'المفضلة',
      orders: 'الطلبات',
      top: 'للأعلى',
      duoOn: 'عرض مزدوج',
      duoOff: 'شبكة',
    },
    hero: {
      eyebrow: 'دار روزيت • منذ 2019 • بانكوك — باريس',
      title: 'الدار الوحيدة عالمياً',
      titleAccent: 'لأزياء النمر الفاخرة',
      subtitle:
        'فخامة بنقشة النمر بنسبة 100% من 47 مشغلاً حول العالم. كل عملية شراء تحمي النمور البرية — 3% لصندوق حماية النمر.',
      cta: 'استكشف البازار',
      cta2: 'أثرنا البيئي',
      stats: ['مشغل', 'دولة', 'نمر محمي'],
    },
    categories: {
      all: 'جميع المشاغل',
      apparel: 'الأزياء',
      bags: 'الحقائب والجلود',
      shoes: 'الأحذية',
      home: 'ديكور المنزل',
      kids: 'أزياء الأطفال',
      accessories: 'الإكسسوارات',
      vintage: 'الأرشيف الكلاسيكي',
    },
    product: {
      addToBag: 'أضف إلى الحقيبة',
      details: 'التفاصيل',
      origin: 'المشغل',
      impact: '3% لحماية الحياة البرية',
      limited: 'إصدار محدود',
      soldOut: 'نفدت الكمية',
      view: 'عرض القطعة',
    },
    cart: {
      title: 'حقيبة التسوق',
      empty: 'حقيبتك فارغة',
      subtotal: 'المجموع الفرعي',
      donation: 'صندوق النمر (3%)',
      total: 'الإجمالي',
      checkout: 'الدفع عبر Shopify',
      continue: 'مواصلة التسوق',
      remove: 'إزالة',
    },
    impact: {
      title: 'سجل حماية النمور',
      subtitle: 'كل بقعة نمر تروي حكاية. تابع أثرنا الجماعي لحظة بلحظة.',
      totalDonated: 'إجمالي التبرعات',
      leopards: 'النمور المحمية',
      hectares: 'الموائل المحمية',
      ateliers: 'الحرفيون المدعومون',
    },
    kids: {
      title: 'سفاري المستكشفين الصغار',
      subtitle: 'تعلّم والعب واجمع شارات حامي النمر!',
      quiz: 'الاختبار اليومي',
      badges: 'شاراتي',
      missions: 'المهام',
    },
    footer: {
      tagline: 'فخامة ذات رسالة',
      rights: '© 2026 روزيت بازار. جميع الحقوق محفوظة.',
    },
  },
  HI: {
    nav: {
      marketplace: 'बाज़ार',
      impact: 'संरक्षण प्रभाव',
      kids: 'किड्स सफारी',
      about: 'हमारे बारे में',
      bag: 'बैग',
      wishlist: 'पसंदीदा',
      orders: 'मेरे ऑर्डर',
      top: 'शीर्ष',
      duoOn: 'डुओ दृश्य',
      duoOff: 'ग्रिड',
    },
    hero: {
      eyebrow: 'मेज़ॉन रोज़ेट • 2019 से • बैंकॉक — पेरिस',
      title: 'दुनिया का एकमात्र',
      titleAccent: 'लेपर्ड एटेलियर',
      subtitle:
        'दुनिया भर के 47 एटेलियर से 100% लेपर्ड प्रिंट लक्ज़री। हर खरीदारी जंगली तेंदुओं की रक्षा करती है — 3% लेपर्ड संरक्षण कोष में।',
      cta: 'बाज़ार देखें',
      cta2: 'हमारा प्रभाव',
      stats: ['एटेलियर', 'देश', 'संरक्षित तेंदुए'],
    },
    categories: {
      all: 'सभी संग्रह',
      apparel: 'परिधान',
      bags: 'बैग और चमड़ा',
      shoes: 'जूते',
      home: 'होम डेकोर',
      kids: 'किड्स कलेक्शन',
      accessories: 'एक्सेसरीज़',
      vintage: 'विंटेज संग्रह',
    },
    product: {
      addToBag: 'बैग में जोड़ें',
      details: 'विवरण',
      origin: 'एटेलियर',
      impact: '3% संरक्षण के लिए',
      limited: 'सीमित संस्करण',
      soldOut: 'स्टॉक समाप्त',
      view: 'देखें',
    },
    cart: {
      title: 'आपका बैग',
      empty: 'आपका बैग खाली है',
      subtotal: 'उप-योग',
      donation: 'लेपर्ड फंड (3%)',
      total: 'कुल राशि',
      checkout: 'Shopify से भुगतान करें',
      continue: 'खरीदारी जारी रखें',
      remove: 'हटाएं',
    },
    impact: {
      title: 'संरक्षण लेज़र',
      subtitle: 'हर रोसेट एक कहानी कहता है। वास्तविक समय में हमारा सामूहिक प्रभाव देखें।',
      totalDonated: 'कुल दान',
      leopards: 'संरक्षित तेंदुए',
      hectares: 'संरक्षित आवास',
      ateliers: 'सहायता प्राप्त कारीगर',
    },
    kids: {
      title: 'नन्हे खोजी सफारी',
      subtitle: 'सीखें, खेलें और अपने लेपर्ड गार्जियन बैज अर्जित करें!',
      quiz: 'दैनिक क्विज़',
      badges: 'मेरे बैज',
      missions: 'मिशन',
    },
    footer: {
      tagline: 'उद्देश्यपूर्ण विलासिता',
      rights: '© 2026 Rosette Bazaar. सर्वाधिकार सुरक्षित।',
    },
  },
};
