import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { User } from 'firebase/auth';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { sanitizeHtml } from './sanitizeHtml';

export interface ProductRecord {
  id: string;
  title_en: string;
  title_th: string;
  title_fr: string;
  description_en: string;
  description_th: string;
  description_fr: string;
  price_thb: number;
  category: string;
  image: string;
  images: string[];
  origin: string;
  stock: number;
  badge?: string | null;
  featured: boolean;
  created_at: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  label_en: string;
  label_th?: string;
  label_fr?: string;
  sort_order: number;
}

export interface OrderItem {
  title_en: string;
  quantity: number;
  price_thb: number;
  category: string;
}

export interface OrderRecord {
  id: string;
  userId: string;
  customer_email: string;
  items: OrderItem[];
  subtotal_thb: number;
  donation_thb: number;
  total_thb: number;
  currency: string;
  status: 'pending' | 'paid' | 'fulfilled' | 'cancelled';
  shipping_country: string;
  payment_method: 'shopify' | 'promptpay';
  shopify_order_id?: string;
  created_at: string;
}

export interface ImpactStats {
  totalDonated: number;
  totalOrders: number;
  leopardsProtected: number;
  hectaresProtected: number;
  artisansSupported: number;
  byCountry: { country: string; amount: number }[];
  byCategory: { category: string; amount: number }[];
  byDate: { date: string; amount: number }[];
  recent: {
    id: string;
    orderId: string;
    amount_thb: number;
    country: string;
    category: string;
    currency: string;
    created_at: string;
  }[];
}

export interface KidsQuizRecord {
  id: string;
  question: string;
  options: string[];
  correct_index: number;
  explanation: string;
  points: number;
}

export interface KidsBadgeRecord {
  id: string;
  name: string;
  icon: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Legendary';
  desc: string;
}

export interface KidsMissionRecord {
  id: string;
  title: string;
  icon: string;
  progress: number;
  reward: string;
  desc: string;
}

export const DEFAULT_KIDS_QUIZZES: KidsQuizRecord[] = [
  {
    id: 'q1',
    question: 'Where do leopards primarily live?',
    options: ['Desert', 'Forests & savannas of Africa/Asia', 'North Pole', 'Ocean'],
    correct_index: 1,
    explanation: 'Leopards thrive in forests, savannas, and mountains across Africa and Asia.',
    points: 50,
  },
  {
    id: 'q2',
    question: 'What are leopard coat spots called?',
    options: ['Stripes', 'Rosettes', 'Dots', 'Stars'],
    correct_index: 1,
    explanation: 'Rosettes — like our name! Each leopard’s rosette pattern is unique like a fingerprint.',
    points: 50,
  },
  {
    id: 'q3',
    question: 'How fast can a leopard sprint?',
    options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'],
    correct_index: 1,
    explanation: 'Up to 58 km/h — and they can leap 6 meters horizontally in a single bound!',
    points: 50,
  },
];

export const DEFAULT_KIDS_BADGES: KidsBadgeRecord[] = [
  { id: 'b1', name: 'Leopard Spotter', icon: '🐆', rarity: 'Common', desc: 'Answer your first Safari quiz correctly' },
  { id: 'b2', name: 'Jungle Guardian', icon: '🌿', rarity: 'Rare', desc: 'Reach 100 explorer points' },
  { id: 'b3', name: 'Rosette Master', icon: '✦', rarity: 'Epic', desc: 'Complete all daily conservation quizzes' },
  { id: 'b4', name: 'Wild Protector', icon: '🛡️', rarity: 'Legendary', desc: 'Complete every explorer mission' },
  { id: 'b5', name: 'Night Prowler', icon: '🌙', rarity: 'Rare', desc: 'Score 150 explorer points' },
  { id: 'b6', name: 'Conservation Hero', icon: '💚', rarity: 'Epic', desc: 'Support the 3% Leopard Preservation Fund' },
];

export const DEFAULT_KIDS_MISSIONS: KidsMissionRecord[] = [
  {
    id: 'm1',
    title: 'Draw Your Leopard',
    icon: '🎨',
    progress: 100,
    reward: '50 pts + Spotter',
    desc: 'Sketch a leopard rosette pattern and share a conservation fact with family.',
  },
  {
    id: 'm2',
    title: 'Habitat Explorer',
    icon: '🗺️',
    progress: 60,
    reward: '30 pts',
    desc: 'Discover 3 leopard reserves in Thailand, Sri Lanka, and South Africa.',
  },
  {
    id: 'm3',
    title: 'Quiz Champion',
    icon: '🧠',
    progress: 35,
    reward: '100 pts + Trophy',
    desc: 'Answer every question in the Safari Quiz deck.',
  },
];

export const DEFAULT_CATEGORIES: CategoryRecord[] = [
  { id: 'c1', slug: 'all', label_en: 'All Ateliers', sort_order: 0 },
  { id: 'c2', slug: 'apparel', label_en: 'Apparel', sort_order: 1 },
  { id: 'c3', slug: 'bags', label_en: 'Bags & Leather', sort_order: 2 },
  { id: 'c4', slug: 'shoes', label_en: 'Footwear', sort_order: 3 },
  { id: 'c5', slug: 'home', label_en: 'Maison Home', sort_order: 4 },
  { id: 'c6', slug: 'kids', label_en: 'Petite Rosette', sort_order: 5 },
  { id: 'c7', slug: 'accessories', label_en: 'Accessories', sort_order: 6 },
  { id: 'c8', slug: 'vintage', label_en: 'Vintage Archive', sort_order: 7 },
];

export const DEFAULT_PRODUCTS: Omit<ProductRecord, 'created_at'>[] = [
  {
    id: 'p1',
    title_en: 'The Jaipur Leopard Silk Coat',
    title_th: 'เสื้อโค้ทผ้าไหมลายเสือดาวชัยปุระ',
    title_fr: 'Manteau en Soie Léopard de Jaipur',
    description_en: 'Hand-block printed mulberry silk trench coat crafted with botanical dyes by our Jaipur & Bangkok master tailors.',
    description_th: 'เสื้อโค้ทผ้าไหมมัลเบอร์รีพิมพ์ลายด้วยมือ ย้อมสีธรรมชาติโดยช่างตัดเย็บชั้นครู',
    description_fr: 'Trench en soie de mûrier imprimé au bloc à la main avec des teintures végétales.',
    price_thb: 8900,
    category: 'apparel',
    image: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80',
    images: [
      'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80',
      'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80',
    ],
    origin: 'Bangkok • Jaipur',
    stock: 12,
    badge: 'LIMITED',
    featured: true,
  },
  {
    id: 'p2',
    title_en: 'Saint-Germain Rosette Mini Bag',
    title_th: 'กระเป๋าแซงต์-แฌร์แม็งลายโรเซตต์',
    title_fr: 'Mini Sac Rosette Saint-Germain',
    description_en: 'Vegetable-tanned Italian calfskin embossed with signature Rosette Bazaar spots and brushed brass clasp.',
    description_th: 'หนังลูกวัวอิตาลีฟอกฝาดปั๊มลายจุดอันเป็นเอกลักษณ์พร้อมตัวล็อกทองเหลืองขัดเงา',
    description_fr: 'Cuir de veau italien tanné végétal embossé du motif léopard signature avec fermoir en laiton.',
    price_thb: 14500,
    category: 'bags',
    image: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800&q=80'],
    origin: 'Paris, France',
    stock: 4,
    badge: 'ATELIER',
    featured: true,
  },
  {
    id: 'p3',
    title_en: 'Chiang Mai Velvet Leopard Loafers',
    title_th: 'รองเท้าโลฟเฟอร์กำมะหยี่เชียงใหม่',
    title_fr: 'Mocassins Velours Léopard Chiang Mai',
    description_en: 'Hand-lasted silk velvet loafers lined in breathable organic cotton with gold-leaf heel detailing.',
    description_th: 'รองเท้าโลฟเฟอร์ผ้ากำมะหยี่ไหมทอมือ ซับในด้วยผ้าฝ้ายออร์แกนิกและส้นประดับทองคำเปลว',
    description_fr: 'Mocassins en velours de soie montés à la main, doublés de coton biologique.',
    price_thb: 6400,
    category: 'shoes',
    image: 'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&q=80'],
    origin: 'Chiang Mai, Thailand',
    stock: 9,
    badge: 'NEW',
    featured: true,
  },
  {
    id: 'p4',
    title_en: 'Maison Rosette Cashmere Throw',
    title_th: 'ผ้าห่มแคชเมียร์เมซง โรเซตต์',
    title_fr: 'Plaid Cachemire Maison Rosette',
    description_en: 'Loom-woven Mongolian cashmere throw featuring warm champagne and espresso rosette jacquard.',
    description_th: 'ผ้าคลุมแคชเมียร์ทอมือจากมองโกเลีย ลายแจ็คการ์ดแชมเปญและเอสเพรสโซ',
    description_fr: 'Plaid en cachemire de Mongolie tissé au métier avec motif jacquard champagne et espresso.',
    price_thb: 11200,
    category: 'home',
    image: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=800&q=80'],
    origin: 'Milan, Italy',
    stock: 7,
    badge: 'MAISON',
    featured: true,
  },
  {
    id: 'p5',
    title_en: 'Petite Rosette Explorer Jacket',
    title_th: 'แจ็คเก็ตนักสำรวจตัวน้อยลายเสือดาว',
    title_fr: 'Veste Explorateur Petite Rosette',
    description_en: 'Organic quilted cotton jacket for young conservationists, complete with embroidered guardian crest.',
    description_th: 'แจ็คเก็ตผ้าฝ้ายออร์แกนิกบุนวมสำหรับเด็ก พร้อมตราสัญลักษณ์ผู้พิทักษ์เสือดาว',
    description_fr: 'Veste matelassée en coton biologique pour jeunes explorateurs avec écusson brodé.',
    price_thb: 3400,
    category: 'kids',
    image: 'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?w=800&q=80'],
    origin: 'Bangkok, Thailand',
    stock: 15,
    badge: 'KIDS',
    featured: false,
  },
  {
    id: 'p6',
    title_en: 'Sukhothai Silk Twill Foulard',
    title_th: 'ผ้าพันคอไหมทวิลสุโขทัย',
    title_fr: 'Foulard Twill de Soie Sukhothai',
    description_en: 'Hand-rolled edges 90x90cm heritage silk scarf in emerald & wild rosette print.',
    description_th: 'ผ้าพันคอไหมแท้ 90x90 ซม. ม้วนริมด้วยมือ ลายโรเซตต์สีเขียวมรกต',
    description_fr: 'Carré de soie 90x90 cm roulotté main, imprimé rosette émeraude et or.',
    price_thb: 4200,
    category: 'accessories',
    image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?w=800&q=80'],
    origin: 'Sukhothai, Thailand',
    stock: 18,
    badge: 'HERITAGE',
    featured: false,
  },
  {
    id: 'p7',
    title_en: '1974 Paris Archive Leopard Cape',
    title_th: 'ผ้าคลุมไหล่วินเทจปารีส 1974',
    title_fr: 'Cape Léopard Archive Paris 1974',
    description_en: 'Authenticated collector archival faux-fur evening cape restored in our Paris atelier.',
    description_th: 'ผ้าคลุมไหล่สำหรับงานกลางคืนจากคลังวินเทจปารีสปี 1974 ผ่านการบูรณะอย่างประณีต',
    description_fr: 'Cape du soir d’archive de 1974 restaurée dans notre atelier parisien.',
    price_thb: 22000,
    category: 'vintage',
    image: 'https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=800&q=80'],
    origin: 'Paris Archive',
    stock: 1,
    badge: '1 OF 1',
    featured: true,
  },
  {
    id: 'p8',
    title_en: 'Wireless Road Silk Slip Dress',
    title_th: 'เดรสผ้าไหมสลิปไวร์เลสโรด',
    title_fr: 'Robe Nuisette en Soie Bangkok',
    description_en: 'Bias-cut Thai silk charmeuse slip dress with hand-painted gold rosette shimmer.',
    description_th: 'เดรสผ้าไหมไทยตัดเฉียงเข้ารูป พิมพ์ลายจุดเสือดาวประกายทอง',
    description_fr: 'Robe coupée en biais en charmeuse de soie thaïlandaise aux reflets dorés.',
    price_thb: 9800,
    category: 'apparel',
    image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80',
    images: ['https://images.unsplash.com/photo-1595777457583-95e059d581b8?w=800&q=80'],
    origin: 'Bangkok, Thailand',
    stock: 6,
    badge: 'BESTSELLER',
    featured: false,
  },
];

function toIsoDate(val: unknown): string {
  if (val && typeof val === 'object' && 'toDate' in val && typeof (val as Timestamp).toDate === 'function') {
    return (val as Timestamp).toDate().toISOString();
  }
  if (typeof val === 'string') return val;
  return new Date().toISOString();
}

function sanitizeCategorySlug(raw: string): string {
  const cleaned = String(raw || 'apparel')
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  return (cleaned || 'apparel').slice(0, 50);
}

function sanitizeId(raw: string, prefix: string): string {
  const cleaned = String(raw || '')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .slice(0, 120);
  return cleaned || `${prefix}_${Date.now()}`;
}

export async function fetchProductsFromFirestore(): Promise<ProductRecord[]> {
  try {
    const q = query(collection(db, 'products'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_PRODUCTS.map((p) => ({ ...p, created_at: new Date().toISOString() }));
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        title_en: String(data.title_en || ''),
        title_th: String(data.title_th || data.title_en || ''),
        title_fr: String(data.title_fr || data.title_en || ''),
        description_en: String(data.description_en || ''),
        description_th: String(data.description_th || data.description_en || ''),
        description_fr: String(data.description_fr || data.description_en || ''),
        price_thb: Number(data.price_thb || 0),
        category: String(data.category || 'apparel'),
        image: String(data.image || ''),
        images: Array.isArray(data.images) ? data.images.map(String) : [String(data.image || '')],
        origin: String(data.origin || 'Bangkok, Thailand'),
        stock: Number(data.stock ?? 0),
        badge: data.badge ? String(data.badge) : undefined,
        featured: Boolean(data.featured),
        created_at: toIsoDate(data.createdAt),
        createdAt: data.createdAt,
        updatedAt: data.updatedAt,
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'products');
  }
}

export async function fetchCategoriesFromFirestore(): Promise<CategoryRecord[]> {
  try {
    const q = query(collection(db, 'categories'), orderBy('sort_order', 'asc'));
    const snap = await getDocs(q);
    if (snap.empty) {
      return DEFAULT_CATEGORIES;
    }
    return snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        slug: String(data.slug || 'all'),
        label_en: String(data.label_en || ''),
        label_th: data.label_th ? String(data.label_th) : undefined,
        label_fr: data.label_fr ? String(data.label_fr) : undefined,
        sort_order: Number(data.sort_order ?? 0),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function seedCatalogToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES) {
      const ref = doc(db, 'categories', cat.id);
      batch.set(ref, {
        slug: cat.slug,
        label_en: cat.label_en,
        sort_order: cat.sort_order,
      });
    }
    for (const p of DEFAULT_PRODUCTS) {
      const ref = doc(db, 'products', p.id);
      batch.set(ref, {
        title_en: p.title_en,
        title_th: p.title_th,
        title_fr: p.title_fr,
        description_en: p.description_en,
        description_th: p.description_th,
        description_fr: p.description_fr,
        price_thb: p.price_thb,
        category: p.category,
        image: p.image,
        images: p.images,
        origin: p.origin,
        stock: Math.max(0, Math.floor(p.stock)),
        badge: p.badge ?? null,
        featured: Boolean(p.featured),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const qItem of DEFAULT_KIDS_QUIZZES) {
      batch.set(doc(db, 'kids_quizzes', qItem.id), {
        question: qItem.question,
        options: qItem.options,
        correct_index: qItem.correct_index,
        explanation: qItem.explanation,
        points: qItem.points,
      });
    }
    for (const badge of DEFAULT_KIDS_BADGES) {
      batch.set(doc(db, 'kids_badges', badge.id), {
        name: badge.name,
        icon: badge.icon,
        rarity: badge.rarity,
        desc: badge.desc,
      });
    }
    for (const mission of DEFAULT_KIDS_MISSIONS) {
      batch.set(doc(db, 'kids_missions', mission.id), {
        title: mission.title,
        icon: mission.icon,
        progress: mission.progress,
        reward: mission.reward,
        desc: mission.desc,
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'products');
  }
}

export async function saveProductToFirestore(
  input: Partial<ProductRecord>,
  isNew: boolean
): Promise<ProductRecord> {
  const id = sanitizeId(input.id || `p_${Date.now()}`, 'p');
  const titleEn = String(input.title_en || '').trim().slice(0, 200);
  const titleTh = String(input.title_th || titleEn).slice(0, 200);
  const titleFr = String(input.title_fr || titleEn).slice(0, 200);
  const descEn = sanitizeHtml(String(input.description_en || '')).slice(0, 20000);
  const descTh = sanitizeHtml(String(input.description_th || descEn)).slice(0, 20000);
  const descFr = sanitizeHtml(String(input.description_fr || descEn)).slice(0, 20000);
  const image = String(
    input.image || 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80'
  ).slice(0, 2000);
  const rawImages = Array.isArray(input.images) && input.images.length > 0 ? input.images : [image];
  const images = rawImages.slice(0, 12).map((u) => String(u).slice(0, 2000));
  const priceThb = Math.max(0, Math.min(100000000, Number(input.price_thb) || 0));
  const stock = Math.max(0, Math.min(1000000, Math.floor(Number(input.stock) || 0)));
  const category = sanitizeCategorySlug(String(input.category || 'apparel'));
  const origin = String(input.origin || 'Bangkok, Thailand').trim().slice(0, 120) || 'Bangkok, Thailand';
  const badge = input.badge ? String(input.badge).slice(0, 50) : null;
  const featured = Boolean(input.featured);

  const productPath = `products/${id}`;
  try {
    if (isNew) {
      await setDoc(doc(db, 'products', id), {
        title_en: titleEn,
        title_th: titleTh,
        title_fr: titleFr,
        description_en: descEn,
        description_th: descTh,
        description_fr: descFr,
        price_thb: priceThb,
        category,
        image,
        images,
        origin,
        stock,
        badge,
        featured,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(doc(db, 'products', id), {
        title_en: titleEn,
        title_th: titleTh,
        title_fr: titleFr,
        description_en: descEn,
        description_th: descTh,
        description_fr: descFr,
        price_thb: priceThb,
        category,
        image,
        images,
        origin,
        stock,
        badge,
        featured,
        updatedAt: serverTimestamp(),
      });
    }

    return {
      id,
      title_en: titleEn,
      title_th: titleTh,
      title_fr: titleFr,
      description_en: descEn,
      description_th: descTh,
      description_fr: descFr,
      price_thb: priceThb,
      category,
      image,
      images,
      origin,
      stock,
      badge,
      featured,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, productPath);
  }
}

export async function deleteProductFromFirestore(id: string): Promise<void> {
  const safeId = sanitizeId(id, 'p');
  try {
    await deleteDoc(doc(db, 'products', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `products/${safeId}`);
  }
}

export async function createOrderWithImpactInFirestore(
  user: User,
  params: {
    customer_email: string;
    items: OrderItem[];
    subtotal_thb: number;
    currency: string;
    shipping_country: string;
    payment_method: 'shopify' | 'promptpay';
  }
): Promise<OrderRecord> {
  const orderId = sanitizeId(`ord_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'ord');
  const impactId = sanitizeId(`imp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, 'imp');
  const subtotal = Math.max(0, Number(params.subtotal_thb) || 0);
  const donation = Math.round(subtotal * 0.03);
  const currency = String(params.currency || 'THB').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'THB';
  const email = String(params.customer_email || user.email || 'guest@rosette.bazaar').trim().slice(0, 254);
  const country = String(params.shipping_country || 'Thailand').trim().slice(0, 100) || 'Thailand';
  const items = params.items.slice(0, 50).map((item) => ({
    title_en: String(item.title_en || 'Leopard Item').slice(0, 200),
    quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
    price_thb: Math.max(0, Number(item.price_thb) || 0),
    category: sanitizeCategorySlug(item.category || 'apparel'),
  }));
  const shopifyOrderId = `shopify_${Date.now()}`;

  try {
    const batch = writeBatch(db);
    const orderRef = doc(db, 'orders', orderId);
    const impactRef = doc(db, 'impact_ledger', impactId);

    batch.set(orderRef, {
      userId: user.uid,
      customer_email: email,
      items,
      subtotal_thb: subtotal,
      donation_thb: donation,
      total_thb: subtotal,
      currency,
      status: 'paid',
      shipping_country: country,
      payment_method: params.payment_method,
      shopify_order_id: shopifyOrderId,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    batch.set(impactRef, {
      orderId,
      amount_thb: donation,
      country,
      category: items[0]?.category || 'apparel',
      currency,
      createdAt: serverTimestamp(),
    });

    await batch.commit();

    return {
      id: orderId,
      userId: user.uid,
      customer_email: email,
      items,
      subtotal_thb: subtotal,
      donation_thb: donation,
      total_thb: subtotal,
      currency,
      status: 'paid',
      shipping_country: country,
      payment_method: params.payment_method,
      shopify_order_id: shopifyOrderId,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `orders/${orderId}`);
  }
}

export async function fetchOrdersFromFirestore(userId: string, isAdmin: boolean): Promise<OrderRecord[]> {
  try {
    const q = isAdmin
      ? query(collection(db, 'orders'), orderBy('createdAt', 'desc'), limit(50))
      : query(collection(db, 'orders'), where('userId', '==', userId), limit(50));

    const snap = await getDocs(q);
    const orders = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        userId: String(data.userId || ''),
        customer_email: String(data.customer_email || ''),
        items: Array.isArray(data.items) ? (data.items as OrderItem[]) : [],
        subtotal_thb: Number(data.subtotal_thb || 0),
        donation_thb: Number(data.donation_thb || 0),
        total_thb: Number(data.total_thb || 0),
        currency: String(data.currency || 'THB'),
        status: (data.status as OrderRecord['status']) || 'paid',
        shipping_country: String(data.shipping_country || 'Thailand'),
        payment_method: (data.payment_method as OrderRecord['payment_method']) || 'shopify',
        shopify_order_id: data.shopify_order_id ? String(data.shopify_order_id) : undefined,
        created_at: toIsoDate(data.createdAt),
      };
    });
    return orders.sort((a, b) => b.created_at.localeCompare(a.created_at));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'orders');
  }
}

export async function fetchImpactFromFirestore(): Promise<ImpactStats> {
  try {
    const q = query(collection(db, 'impact_ledger'), orderBy('createdAt', 'desc'));
    const snap = await getDocs(q);
    const entries = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: d.id,
        orderId: String(data.orderId || ''),
        amount_thb: Number(data.amount_thb || 0),
        country: String(data.country || 'Thailand'),
        category: String(data.category || 'apparel'),
        currency: String(data.currency || 'THB'),
        created_at: toIsoDate(data.createdAt),
      };
    });

    const totalDonated = entries.reduce((s, r) => s + r.amount_thb, 0);
    const totalOrders = entries.length;
    const byCountry: Record<string, number> = {};
    const byCategory: Record<string, number> = {};
    const byDate: Record<string, number> = {};

    entries.forEach((r) => {
      byCountry[r.country] = (byCountry[r.country] || 0) + r.amount_thb;
      byCategory[r.category] = (byCategory[r.category] || 0) + r.amount_thb;
      const day = r.created_at.slice(0, 10);
      byDate[day] = (byDate[day] || 0) + r.amount_thb;
    });

    return {
      totalDonated,
      totalOrders,
      leopardsProtected: Math.floor(totalDonated / 1500) + 127,
      hectaresProtected: Math.floor(totalDonated / 8) + 3420,
      artisansSupported: 47,
      byCountry: Object.entries(byCountry).map(([country, amount]) => ({ country, amount })),
      byCategory: Object.entries(byCategory).map(([category, amount]) => ({ category, amount })),
      byDate: Object.entries(byDate)
        .map(([date, amount]) => ({ date, amount }))
        .sort((a, b) => a.date.localeCompare(b.date))
        .slice(-14),
      recent: entries.slice(0, 6),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'impact_ledger');
  }
}

export async function updateOrderStatusInFirestore(
  orderId: string,
  status: OrderRecord['status']
): Promise<void> {
  const safeId = sanitizeId(orderId, 'ord');
  try {
    await updateDoc(doc(db, 'orders', safeId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `orders/${safeId}`);
  }
}

export async function fetchKidsSafariFromFirestore(): Promise<{
  quizzes: KidsQuizRecord[];
  badges: KidsBadgeRecord[];
  missions: KidsMissionRecord[];
}> {
  try {
    const [quizSnap, badgeSnap, missionSnap] = await Promise.all([
      getDocs(collection(db, 'kids_quizzes')),
      getDocs(collection(db, 'kids_badges')),
      getDocs(collection(db, 'kids_missions')),
    ]);

    const quizzes: KidsQuizRecord[] = quizSnap.empty
      ? DEFAULT_KIDS_QUIZZES
      : quizSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            question: String(data.question || ''),
            options: Array.isArray(data.options) ? data.options.map(String) : [],
            correct_index: Number(data.correct_index ?? 0),
            explanation: String(data.explanation || ''),
            points: Number(data.points ?? 50),
          };
        });

    const badges: KidsBadgeRecord[] = badgeSnap.empty
      ? DEFAULT_KIDS_BADGES
      : badgeSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            name: String(data.name || ''),
            icon: String(data.icon || '🐆'),
            rarity: (data.rarity as KidsBadgeRecord['rarity']) || 'Common',
            desc: String(data.desc || ''),
          };
        });

    const missions: KidsMissionRecord[] = missionSnap.empty
      ? DEFAULT_KIDS_MISSIONS
      : missionSnap.docs.map((d) => {
          const data = d.data();
          return {
            id: d.id,
            title: String(data.title || ''),
            icon: String(data.icon || '🎯'),
            progress: Number(data.progress ?? 0),
            reward: String(data.reward || ''),
            desc: String(data.desc || ''),
          };
        });

    return { quizzes, badges, missions };
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'kids_quizzes');
  }
}

export interface SubscriberRecord {
  id: string;
  email: string;
  lang: 'EN' | 'TH' | 'FR';
  source: string;
  created_at: string;
}

const SUBSCRIBER_EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function subscribeToNewsletterInFirestore(
  rawEmail: string,
  lang: 'EN' | 'TH' | 'FR' = 'EN',
  source = 'footer'
): Promise<SubscriberRecord> {
  const email = String(rawEmail || '').trim().toLowerCase().slice(0, 254);
  if (email.length < 3 || !SUBSCRIBER_EMAIL_RE.test(email)) {
    throw new Error('Please enter a valid email address.');
  }

  const safeLang: 'EN' | 'TH' | 'FR' = lang === 'TH' || lang === 'FR' ? lang : 'EN';
  const safeSource = String(source || 'footer').trim().slice(0, 40) || 'footer';
  const subscriberId = sanitizeId(
    `sub_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    'sub'
  );
  const docPath = `subscribers/${subscriberId}`;

  try {
    await setDoc(doc(db, 'subscribers', subscriberId), {
      email,
      lang: safeLang,
      source: safeSource,
      createdAt: serverTimestamp(),
    });
    return {
      id: subscriberId,
      email,
      lang: safeLang,
      source: safeSource,
      created_at: new Date().toISOString(),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, docPath);
  }
}
