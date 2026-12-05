import { Heart, Leaf, ShoppingBag, Trash2, ArrowRight, Eye } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../lib/currencies';
import type { ProductRecord } from '../lib/firestoreService';
import type { Lang } from '../lib/i18n';
import { FALLBACK_LEOPARD_IMAGE, resolveProductImage } from '../lib/productAssets';
import { getLocalizedProductCopy } from '../lib/productTranslations';

interface WishlistSectionProps {
  items: ProductRecord[];
  currency: CurrencyCode;
  lang: Lang;
  onRemove: (product: ProductRecord) => void;
  onAddToBag: (product: ProductRecord) => void;
  onSelectProduct: (product: ProductRecord) => void;
  onAddAllToBag: () => void;
  onClearWishlist: () => void;
  onBrowseMarketplace: () => void;
}

interface WishlistCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  savedCount: (n: number) => string;
  totalValue: string;
  addAll: string;
  clearAll: string;
  emptyTitle: string;
  emptyDesc: string;
  browse: string;
  addToBag: string;
  soldOut: string;
  remove: string;
  view: string;
  impact: string;
}

const WISHLIST_COPY: Record<Lang, WishlistCopy> = {
  EN: {
    eyebrow: 'CURATED SAVES',
    title: 'Your Wishlist',
    subtitle: 'Pieces reserved for your private wardrobe. Every selection supports wild leopard conservation.',
    savedCount: (n) => `${n} saved ${n === 1 ? 'piece' : 'pieces'}`,
    totalValue: 'Estimated total',
    addAll: 'Add All to Bag',
    clearAll: 'Clear Wishlist',
    emptyTitle: 'Your wishlist is empty',
    emptyDesc: 'Tap the heart on any atelier creation in the marketplace to save it here for later.',
    browse: 'Explore Marketplace',
    addToBag: 'Add to Bag',
    soldOut: 'Sold Out',
    remove: 'Remove from wishlist',
    view: 'View',
    impact: '3% to conservation',
  },
  TH: {
    eyebrow: 'รายการที่คัดสรรไว้',
    title: 'รายการโปรดของคุณ',
    subtitle: 'ชิ้นงานที่บันทึกไว้สำหรับคุณ ทุกคำสั่งซื้อร่วมสมทบทุนอนุรักษ์เสือดาวป่า 3%',
    savedCount: (n) => `${n} รายการที่บันทึกไว้`,
    totalValue: 'มูลค่ารวมโดยประมาณ',
    addAll: 'เพิ่มทั้งหมดลงกระเป๋า',
    clearAll: 'ล้างรายการโปรด',
    emptyTitle: 'รายการโปรดของคุณยังว่างอยู่',
    emptyDesc: 'กดไอคอนหัวใจบนสินค้าที่คุณชื่นชอบในตลาดเพื่อบันทึกไว้ดูภายหลัง',
    browse: 'เลือกชมสินค้าทั้งหมด',
    addToBag: 'ใส่กระเป๋า',
    soldOut: 'สินค้าหมด',
    remove: 'นำออกจากรายการโปรด',
    view: 'ดูรายละเอียด',
    impact: '3% เพื่อการอนุรักษ์',
  },
  FR: {
    eyebrow: 'SÉLECTION PRIVÉE',
    title: 'Votre Liste d’Envies',
    subtitle: 'Vos pièces favorites réservées ici. Chaque création soutient la préservation des léopards sauvages.',
    savedCount: (n) => `${n} ${n === 1 ? 'pièce enregistrée' : 'pièces enregistrées'}`,
    totalValue: 'Valeur estimée',
    addAll: 'Tout ajouter au panier',
    clearAll: 'Vider la liste',
    emptyTitle: 'Votre liste d’envies est vide',
    emptyDesc: 'Touchez le cœur sur n’importe quelle création du marché pour l’enregistrer ici.',
    browse: 'Explorer le Marché',
    addToBag: 'Ajouter au Panier',
    soldOut: 'Épuisé',
    remove: 'Retirer de la liste',
    view: 'Voir',
    impact: '3% pour la conservation',
  },
  JA: {
    eyebrow: '厳選コレクション',
    title: 'ウィッシュリスト',
    subtitle: 'お気に入りのレオパード作品を保存。すべての購入の3%が野生ヒョウ保護に寄付されます。',
    savedCount: (n) => `${n}点保存中`,
    totalValue: '合計金額（目安）',
    addAll: 'すべてバッグに追加',
    clearAll: 'リストを空にする',
    emptyTitle: 'ウィッシュリストは空です',
    emptyDesc: 'マーケットプレイスの商品カードにあるハートをタップして保存してください。',
    browse: 'マーケットプレイスを見る',
    addToBag: 'バッグに追加',
    soldOut: '完売',
    remove: 'リストから削除',
    view: '詳細を見る',
    impact: '3% 保護活動へ',
  },
  ZH: {
    eyebrow: '臻选收藏',
    title: '您的心愿单',
    subtitle: '为您私人衣橱保留的豹纹臻品。每次选购都将捐赠3%用于野生豹保护。',
    savedCount: (n) => `已收藏 ${n} 件`,
    totalValue: '预估总价',
    addAll: '全部加入购物袋',
    clearAll: '清空心愿单',
    emptyTitle: '您的心愿单还是空的',
    emptyDesc: '点击任意商品卡片上的红心图标即可将心仪单品保存至此。',
    browse: '探索全部单品',
    addToBag: '加入购物袋',
    soldOut: '已售罄',
    remove: '移出心愿单',
    view: '查看详情',
    impact: '3% 用于生态保护',
  },
  KO: {
    eyebrow: '큐레이션 위시리스트',
    title: '위시리스트',
    subtitle: '나만의 레오파드 컬렉션을 저장하세요. 모든 구매 금액의 3%가 야생 표범 보호에 기부됩니다.',
    savedCount: (n) => `${n}개 저장됨`,
    totalValue: '예상 합계',
    addAll: '모두 쇼핑백에 담기',
    clearAll: '위시리스트 비우기',
    emptyTitle: '위시리스트가 비어 있습니다',
    emptyDesc: '마켓플레이스에서 마음에 드는 작품의 하트 아이콘을 눌러 저장하세요.',
    browse: '마켓플레이스 둘러보기',
    addToBag: '쇼핑백에 담기',
    soldOut: '품절',
    remove: '위시리스트에서 삭제',
    view: '상세 보기',
    impact: '3% 보호 기금',
  },
  ES: {
    eyebrow: 'SELECCIÓN PRIVADA',
    title: 'Tu Lista de Deseos',
    subtitle: 'Piezas reservadas para tu armario privado. Cada elección apoya la conservación del leopardo salvaje.',
    savedCount: (n) => `${n} ${n === 1 ? 'pieza guardada' : 'piezas guardadas'}`,
    totalValue: 'Total estimado',
    addAll: 'Añadir todo a la bolsa',
    clearAll: 'Vaciar lista',
    emptyTitle: 'Tu lista de deseos está vacía',
    emptyDesc: 'Toca el corazón en cualquier creación del catálogo para guardarla aquí.',
    browse: 'Explorar Catálogo',
    addToBag: 'Añadir a la bolsa',
    soldOut: 'Agotado',
    remove: 'Quitar de favoritos',
    view: 'Ver',
    impact: '3% para conservación',
  },
  DE: {
    eyebrow: 'KURATIERTE MERKLISTE',
    title: 'Ihre Wunschliste',
    subtitle: 'Für Ihre private Garderobe reserviert. Jeder Kauf unterstützt den Schutz wilder Leoparden.',
    savedCount: (n) => `${n} gespeichert`,
    totalValue: 'Geschätzter Gesamtpreis',
    addAll: 'Alle in die Tasche',
    clearAll: 'Liste leeren',
    emptyTitle: 'Ihre Wunschliste ist leer',
    emptyDesc: 'Tippen Sie auf das Herz bei jedem Atelierstück, um es hier zu speichern.',
    browse: 'Atelier entdecken',
    addToBag: 'In die Tasche',
    soldOut: 'Ausverkauft',
    remove: 'Von der Liste entfernen',
    view: 'Ansehen',
    impact: '3% für Artenschutz',
  },
  IT: {
    eyebrow: 'SELEZIONE PRIVATA',
    title: 'La Tua Wishlist',
    subtitle: 'Capi riservati per il tuo guardaroba. Ogni scelta sostiene la conservazione dei leopardi.',
    savedCount: (n) => `${n} ${n === 1 ? 'capo salvato' : 'capi salvati'}`,
    totalValue: 'Totale stimato',
    addAll: 'Aggiungi tutto alla borsa',
    clearAll: 'Svuota wishlist',
    emptyTitle: 'La tua wishlist è vuota',
    emptyDesc: 'Tocca il cuore su qualsiasi creazione per salvarla qui.',
    browse: 'Esplora Boutique',
    addToBag: 'Aggiungi',
    soldOut: 'Esaurito',
    remove: 'Rimuovi dalla wishlist',
    view: 'Vedi',
    impact: '3% per la conservazione',
  },
  PT: {
    eyebrow: 'SELEÇÃO PRIVADA',
    title: 'Sua Lista de Desejos',
    subtitle: 'Peças reservadas para o seu guarda-roupa. Cada compra apoia a preservação dos leopardos.',
    savedCount: (n) => `${n} ${n === 1 ? 'peça salva' : 'peças salvas'}`,
    totalValue: 'Total estimado',
    addAll: 'Adicionar tudo à sacola',
    clearAll: 'Limpar lista',
    emptyTitle: 'Sua lista de desejos está vazia',
    emptyDesc: 'Toque no coração em qualquer criação do bazar para salvar aqui.',
    browse: 'Explorar Bazar',
    addToBag: 'Adicionar',
    soldOut: 'Esgotado',
    remove: 'Remover dos favoritos',
    view: 'Ver',
    impact: '3% para conservação',
  },
  AR: {
    eyebrow: 'مختاراتك الخاصة',
    title: 'قائمة الأمنيات',
    subtitle: 'قطع محفوظة لخزانتك الخاصة. كل اختيار يدعم صندوق حماية الفهد البري بنسبة 3%.',
    savedCount: (n) => `${n} قطعة محفوظة`,
    totalValue: 'الإجمالي التقديري',
    addAll: 'أضف الكل إلى الحقيبة',
    clearAll: 'مسح القائمة',
    emptyTitle: 'قائمة الأمنيات فارغة',
    emptyDesc: 'اضغط على أيقونة القلب في أي منتج لحفظه هنا لاحقاً.',
    browse: 'استكشف المتجر',
    addToBag: 'أضف إلى الحقيبة',
    soldOut: 'نفدت الكمية',
    remove: 'إزالة من القائمة',
    view: 'عرض',
    impact: '3% لصالح الحفاظ على البيئة',
  },
  HI: {
    eyebrow: 'क्यूरेटेड संग्रह',
    title: 'आपकी विशलिस्ट',
    subtitle: 'आपकी निजी पसंद के लिए सहेजे गए पीस। हर खरीद का 3% तेंदुआ संरक्षण में जाता है।',
    savedCount: (n) => `${n} सहेजे गए`,
    totalValue: 'अनुमानित कुल',
    addAll: 'सभी को बैग में जोड़ें',
    clearAll: 'विशलिस्ट खाली करें',
    emptyTitle: 'आपकी विशलिस्ट खाली है',
    emptyDesc: 'किसी भी उत्पाद पर दिल के आइकन को दबाकर उसे यहाँ सहेजें।',
    browse: 'बाज़ार देखें',
    addToBag: 'बैग में जोड़ें',
    soldOut: 'स्टॉक समाप्त',
    remove: 'विशलिस्ट से हटाएं',
    view: 'देखें',
    impact: '3% संरक्षण के लिए',
  },
};

export default function WishlistSection({
  items,
  currency,
  lang,
  onRemove,
  onAddToBag,
  onSelectProduct,
  onAddAllToBag,
  onClearWishlist,
  onBrowseMarketplace,
}: WishlistSectionProps) {
  const titleFor = (p: ProductRecord) => getLocalizedProductCopy(p, lang).title;
  const totalTHB = items.reduce((sum, item) => sum + item.price_thb, 0);
  const copy = WISHLIST_COPY[lang] || WISHLIST_COPY.EN;

  return (
    <section aria-labelledby="wishlist-heading" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#C9A86A]/20">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B7355] dark:text-[#D4B98A] uppercase">{copy.eyebrow}</p>
          <h1 id="wishlist-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#0F3D2E] dark:text-[#FFF8E7] mt-1">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8B7355] dark:text-[#D4B98A] mt-1.5 max-w-2xl">{copy.subtitle}</p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="liquid-glass rounded-2xl px-4 py-2.5 text-xs">
              <span className="text-[#8B7355] dark:text-[#D4B98A]">{copy.savedCount(items.length)} • {copy.totalValue}: </span>
              <span className="font-semibold text-[#0F3D2E] dark:text-[#FFF8E7] tabular-nums">{formatPrice(totalTHB, currency)}</span>
            </div>
            <button
              type="button"
              onClick={onAddAllToBag}
              className="liquid-pill bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full px-5 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition shadow-md flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag size={14} /> {copy.addAll}
            </button>
            <button
              type="button"
              onClick={onClearWishlist}
              className="liquid-pill bg-white dark:bg-[#103024] border border-[#C9A86A]/25 text-[#0F3D2E]/80 dark:text-[#FFF8E7]/85 hover:text-red-700 dark:hover:text-red-300 hover:border-red-200 dark:hover:border-red-500/40 rounded-full px-4 py-2.5 text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Trash2 size={13} /> {copy.clearAll}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-[24px] p-10 sm:p-16 text-center mt-8 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#FFF8E8] dark:bg-[#133628] border border-[#C9A86A]/25 flex items-center justify-center mx-auto">
            <Heart size={26} className="text-[#C9A86A]" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[#0F3D2E] dark:text-[#FFF8E7] mt-5">{copy.emptyTitle}</h2>
          <p className="text-sm text-[#8B7355] dark:text-[#D4B98A] mt-2 leading-6">{copy.emptyDesc}</p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="liquid-pill mt-6 bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full px-7 py-3 text-sm font-semibold hover:bg-[#1A5C45] transition shadow-md inline-flex items-center gap-2 whitespace-nowrap"
          >
            {copy.browse} <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {items.map((product) => (
            <article
              key={product.id}
              className="group glass-card rounded-[22px] overflow-hidden hover:border-[#C9A86A]/35 hover:shadow-xl hover:shadow-[#0F3D2E]/5 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF8E8] dark:bg-[#0B2219]">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="block w-full h-full text-start"
                  aria-label={`${copy.view} ${titleFor(product)}`}
                >
                  <img
                    src={resolveProductImage(product.image, product.category)}
                    alt={titleFor(product)}
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== FALLBACK_LEOPARD_IMAGE) img.src = FALLBACK_LEOPARD_IMAGE;
                    }}
                    className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-700"
                    loading="lazy"
                  />
                </button>
                <button
                  type="button"
                  onClick={() => onRemove(product)}
                  aria-label={`${copy.remove}: ${titleFor(product)}`}
                  aria-pressed={true}
                  className="liquid-pill absolute top-3 end-3 z-10 w-10 h-10 rounded-full bg-[#0F3D2E] text-[#C9A86A] border border-[#C9A86A]/40 shadow-md flex items-center justify-center hover:bg-[#1A5C45] transition"
                >
                  <Heart size={16} fill="#C9A86A" className="text-[#C9A86A]" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="liquid-glass absolute bottom-3 start-3 z-10 text-[#0F3D2E] dark:text-[#FFF8E7] text-[11px] font-semibold px-3 py-1.5 rounded-full flex items-center gap-1.5 hover:bg-white dark:hover:bg-[#154030] transition"
                >
                  <Eye size={12} /> {copy.view}
                </button>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="text-[11px] uppercase tracking-[0.12em] text-[#8B7355] dark:text-[#D4B98A] font-medium">
                  {product.origin} • {product.category}
                </div>
                <h2 className="font-semibold text-[15px] text-[#0F3D2E] dark:text-[#FFF8E7] leading-snug mt-1.5 line-clamp-2 min-h-[42px]">
                  {titleFor(product)}
                </h2>
                <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#C9A86A]/15 gap-2">
                  <div>
                    <div className="font-semibold text-[15px] text-[#0F3D2E] dark:text-[#FFF8E7] tabular-nums">
                      {formatPrice(product.price_thb, currency)}
                    </div>
                    <div className="text-[11px] text-emerald-700 dark:text-emerald-300 font-medium flex items-center gap-1 mt-0.5">
                      <Leaf size={10} /> {copy.impact}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToBag(product)}
                    disabled={product.stock === 0}
                    className="liquid-pill bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
                  >
                    <ShoppingBag size={14} /> {product.stock === 0 ? copy.soldOut : copy.addToBag}
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
