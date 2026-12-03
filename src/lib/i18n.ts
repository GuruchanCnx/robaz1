export type Lang = 'TH' | 'EN' | 'FR';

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
    },
    hero: {
      eyebrow: 'Maison Rosette • Since 2019 • Bangkok — Paris',
      title: "The World's Only",
      titleAccent: 'Leopard Atelier',
      subtitle:
        'Curated leopard-print luxury from 47 ateliers worldwide. Every purchase protects wild leopards — 3% to the Leopard Preservation Fund.',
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
    },
    hero: {
      eyebrow: 'เมซง โรเซตต์ • ตั้งแต่ 2019 • กรุงเทพ — ปารีส',
      title: 'ห้องเสื้อลายเสือดาว',
      titleAccent: 'หนึ่งเดียวในโลก',
      subtitle:
        'สินค้าลักชัวรีลายเสือดาวคัดสรรจาก 47 อะเทลิเยร์ทั่วโลก ทุกการซื้อช่วยปกป้องเสือดาวป่า — 3% สมทบทุนอนุรักษ์เสือดาว',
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
    },
    hero: {
      eyebrow: 'Maison Rosette • Depuis 2019 • Bangkok — Paris',
      title: 'Le Seul Atelier',
      titleAccent: 'Léopard au Monde',
      subtitle:
        'Luxe léopard curated de 47 ateliers mondiaux. Chaque achat protège les léopards sauvages — 3% au Fonds de Préservation.',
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
};
