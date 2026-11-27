import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';
import { triggerRestore } from './db-wake.js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.VITE_SUPABASE_URL || '';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.VITE_SUPABASE_ANON_KEY || '';

function createMockSupabase() {
  console.warn('[AI Studio] Supabase env vars not configured — using in-memory store');

  const now = Date.now();
  const tables = {
    categories: [
      { id: 'c1', slug: 'all', label_en: 'All Ateliers', sort_order: 0 },
      { id: 'c2', slug: 'apparel', label_en: 'Apparel', sort_order: 1 },
      { id: 'c3', slug: 'bags', label_en: 'Bags & Leather', sort_order: 2 },
      { id: 'c4', slug: 'shoes', label_en: 'Footwear', sort_order: 3 },
      { id: 'c5', slug: 'home', label_en: 'Maison Home', sort_order: 4 },
      { id: 'c6', slug: 'kids', label_en: 'Petite Rosette', sort_order: 5 },
      { id: 'c7', slug: 'accessories', label_en: 'Accessories', sort_order: 6 },
      { id: 'c8', slug: 'vintage', label_en: 'Vintage Archive', sort_order: 7 },
    ],
    products: [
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 6).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 5).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 24 * 1).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 12).toISOString(),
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
        created_at: new Date(now - 1000 * 60 * 60 * 6).toISOString(),
      },
    ],
    orders: [
      {
        id: 'ord-1001',
        customer_email: 'amelie@atelier.fr',
        items: [{ title_en: 'The Jaipur Leopard Silk Coat', quantity: 1, price_thb: 8900, category: 'apparel' }],
        subtotal_thb: 8900,
        donation_thb: 267,
        total_thb: 8900,
        currency: 'EUR',
        status: 'paid',
        shipping_country: 'France',
        payment_method: 'shopify',
        shopify_order_id: 'shopify_1001',
        created_at: new Date(now - 1000 * 60 * 60 * 48).toISOString(),
      },
      {
        id: 'ord-1002',
        customer_email: 'niran@bangkok.th',
        items: [{ title_en: 'Saint-Germain Rosette Mini Bag', quantity: 1, price_thb: 14500, category: 'bags' }],
        subtotal_thb: 14500,
        donation_thb: 435,
        total_thb: 14500,
        currency: 'THB',
        status: 'paid',
        shipping_country: 'Thailand',
        payment_method: 'shopify',
        shopify_order_id: 'shopify_1002',
        created_at: new Date(now - 1000 * 60 * 60 * 24).toISOString(),
      },
    ],
    impact_ledger: [
      { id: 'imp-1', order_id: 'ord-1001', amount_thb: 45200, country: 'Thailand', category: 'apparel', currency: 'THB', created_at: new Date(now - 1000 * 60 * 60 * 24 * 4).toISOString() },
      { id: 'imp-2', order_id: 'ord-1002', amount_thb: 32100, country: 'France', category: 'bags', currency: 'EUR', created_at: new Date(now - 1000 * 60 * 60 * 24 * 3).toISOString() },
      { id: 'imp-3', order_id: 'ord-1003', amount_thb: 28900, country: 'USA', category: 'shoes', currency: 'USD', created_at: new Date(now - 1000 * 60 * 60 * 24 * 2).toISOString() },
      { id: 'imp-4', order_id: 'ord-1004', amount_thb: 18700, country: 'Singapore', category: 'home', currency: 'SGD', created_at: new Date(now - 1000 * 60 * 60 * 24 * 1).toISOString() },
      { id: 'imp-5', order_id: 'ord-1005', amount_thb: 12400, country: 'Japan', category: 'accessories', currency: 'JPY', created_at: new Date(now - 1000 * 60 * 60 * 6).toISOString() },
      { id: 'imp-6', order_id: 'ord-1006', amount_thb: 9800, country: 'UK', category: 'vintage', currency: 'GBP', created_at: new Date(now - 1000 * 60 * 60 * 2).toISOString() },
    ],
    kids_quizzes: [
      { id: 'q1', question: 'Where do leopards primarily live?', options: ['Desert', 'Forests & savannas of Africa/Asia', 'North Pole', 'Ocean'], correct_index: 1, explanation: 'Leopards thrive in forests, savannas and mountains across Africa and Asia.', points: 50 },
      { id: 'q2', question: 'What are leopard spots called?', options: ['Stripes', 'Rosettes', 'Dots', 'Stars'], correct_index: 1, explanation: 'Rosettes — like our name! Each pattern is unique, like fingerprints.', points: 50 },
    ],
    kids_badges: [
      { id: 'b1', name: 'Leopard Spotter', rarity: 'Common', icon: '🐆' },
      { id: 'b2', name: 'Jungle Guardian', rarity: 'Rare', icon: '🌿' },
    ],
    kids_missions: [
      { id: 'm1', title: 'Draw Your Leopard', progress: 100, reward: '50 pts' },
      { id: 'm2', title: 'Habitat Explorer', progress: 60, reward: '30 pts' },
    ],
  };

  function buildQuery(tableName) {
    const state = {
      op: 'select',
      payload: null,
      filters: [],
      orderBy: null,
      limitCount: null,
      isSingle: false,
    };

    const execute = async () => {
      const list = tables[tableName] || (tables[tableName] = []);

      if (state.op === 'insert') {
        const items = Array.isArray(state.payload) ? state.payload : [state.payload];
        const inserted = items.map((item) => ({
          id: item.id || `${tableName}_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          created_at: item.created_at || new Date().toISOString(),
          ...item,
        }));
        list.unshift(...inserted);
        const result = state.isSingle ? inserted[0] : inserted;
        return { data: result, error: null };
      }

      if (state.op === 'update') {
        let updated = [];
        for (let i = 0; i < list.length; i++) {
          if (state.filters.every((fn) => fn(list[i]))) {
            list[i] = { ...list[i], ...state.payload };
            updated.push(list[i]);
          }
        }
        const result = state.isSingle ? (updated[0] || null) : updated;
        return { data: result, error: null };
      }

      if (state.op === 'delete') {
        const remaining = list.filter((row) => !state.filters.every((fn) => fn(row)));
        tables[tableName] = remaining;
        return { data: null, error: null };
      }

      // select
      let rows = list.filter((row) => state.filters.every((fn) => fn(row)));
      if (state.orderBy) {
        const { col, ascending } = state.orderBy;
        rows = [...rows].sort((a, b) => {
          const av = a[col] ?? '';
          const bv = b[col] ?? '';
          if (av < bv) return ascending ? -1 : 1;
          if (av > bv) return ascending ? 1 : -1;
          return 0;
        });
      }
      if (typeof state.limitCount === 'number') {
        rows = rows.slice(0, state.limitCount);
      }
      const result = state.isSingle ? (rows[0] || null) : rows;
      return { data: result, error: null };
    };

    const builder = {
      select() { return builder; },
      insert(payload) { state.op = 'insert'; state.payload = payload; return builder; },
      update(payload) { state.op = 'update'; state.payload = payload; return builder; },
      delete() { state.op = 'delete'; return builder; },
      eq(col, val) { state.filters.push((row) => row[col] === val); return builder; },
      ilike(col, pattern) {
        const needle = String(pattern).replace(/%/g, '').toLowerCase();
        state.filters.push((row) => String(row[col] || '').toLowerCase().includes(needle));
        return builder;
      },
      order(col, opts = { ascending: true }) {
        state.orderBy = { col, ascending: opts?.ascending !== false };
        return builder;
      },
      limit(n) { state.limitCount = n; return builder; },
      single() { state.isSingle = true; return builder; },
      then(resolve, reject) { return execute().then(resolve, reject); },
    };

    return builder;
  }

  return {
    from: (tableName) => buildQuery(tableName),
    storage: {
      from: () => ({
        upload: async (fileName, buffer) => {
          try {
            const uploadsDir = path.resolve('uploads');
            await fs.promises.mkdir(uploadsDir, { recursive: true });
            await fs.promises.writeFile(path.join(uploadsDir, fileName), buffer);
            return { data: { path: fileName }, error: null };
          } catch (err) {
            return { data: null, error: err };
          }
        },
        getPublicUrl: (fileName) => ({
          data: { publicUrl: `/uploads/${fileName}` },
        }),
      }),
    },
  };
}

const supabase = (supabaseUrl && supabaseKey)
  ? createClient(supabaseUrl, supabaseKey, {
      global: {
        fetch: async (url, options) => {
          const res = await fetch(url, options);
          if (!res.ok && res.status >= 500) triggerRestore();
          return res;
        },
      },
    })
  : createMockSupabase();

export default supabase;
