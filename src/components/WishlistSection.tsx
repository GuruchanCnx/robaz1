import { Heart, Leaf, ShoppingBag, Trash2, ArrowRight, Eye } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../lib/currencies';
import type { ProductRecord } from '../lib/firestoreService';
import type { Lang } from '../lib/i18n';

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

const FALLBACK_IMAGE = 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80';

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
  const titleFor = (p: ProductRecord) => (lang === 'TH' ? p.title_th : lang === 'FR' ? p.title_fr : p.title_en);
  const totalTHB = items.reduce((sum, item) => sum + item.price_thb, 0);

  const copy = {
    EN: {
      eyebrow: 'CURATED SAVES',
      title: 'Your Wishlist',
      subtitle: 'Pieces reserved for your private wardrobe. Every selection supports wild leopard conservation.',
      savedCount: (n: number) => `${n} saved ${n === 1 ? 'piece' : 'pieces'}`,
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
      savedCount: (n: number) => `${n} รายการที่บันทึกไว้`,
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
      savedCount: (n: number) => `${n} ${n === 1 ? 'pièce enregistrée' : 'pièces enregistrées'}`,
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
  }[lang];

  return (
    <section aria-labelledby="wishlist-heading" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-[#C9A86A]/20">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B7355] uppercase">{copy.eyebrow}</p>
          <h1 id="wishlist-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#0F3D2E] mt-1">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8B7355] mt-1.5 max-w-2xl">{copy.subtitle}</p>
        </div>

        {items.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="bg-white border border-[#C9A86A]/20 rounded-2xl px-4 py-2.5 text-xs">
              <span className="text-[#8B7355]">{copy.savedCount(items.length)} • {copy.totalValue}: </span>
              <span className="font-semibold text-[#0F3D2E] tabular-nums">{formatPrice(totalTHB, currency)}</span>
            </div>
            <button
              type="button"
              onClick={onAddAllToBag}
              className="bg-[#0F3D2E] text-white rounded-full px-5 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition shadow-md flex items-center gap-2 whitespace-nowrap shrink-0"
            >
              <ShoppingBag size={14} /> {copy.addAll}
            </button>
            <button
              type="button"
              onClick={onClearWishlist}
              className="bg-white border border-[#C9A86A]/25 text-[#0F3D2E]/80 hover:text-red-700 hover:border-red-200 rounded-full px-4 py-2.5 text-xs font-semibold transition flex items-center gap-1.5 whitespace-nowrap shrink-0"
            >
              <Trash2 size={13} /> {copy.clearAll}
            </button>
          </div>
        )}
      </div>

      {items.length === 0 ? (
        <div className="glass-card rounded-[24px] p-10 sm:p-16 text-center mt-8 max-w-2xl mx-auto">
          <div className="w-16 h-16 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/25 flex items-center justify-center mx-auto">
            <Heart size={26} className="text-[#C9A86A]" />
          </div>
          <h2 className="font-display text-2xl font-medium text-[#0F3D2E] mt-5">{copy.emptyTitle}</h2>
          <p className="text-sm text-[#8B7355] mt-2 leading-6">{copy.emptyDesc}</p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="mt-6 bg-[#0F3D2E] text-white rounded-full px-7 py-3 text-sm font-semibold hover:bg-[#1A5C45] transition shadow-md inline-flex items-center gap-2 whitespace-nowrap"
          >
            {copy.browse} <ArrowRight size={15} />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mt-8">
          {items.map((product) => (
            <article
              key={product.id}
              className="group bg-white rounded-[20px] overflow-hidden border border-[#C9A86A]/15 hover:border-[#C9A86A]/35 hover:shadow-xl hover:shadow-[#0F3D2E]/5 transition-all duration-300 flex flex-col"
            >
              <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF8E8]">
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="block w-full h-full text-left"
                  aria-label={`${copy.view} ${titleFor(product)}`}
                >
                  <img
                    src={product.image}
                    alt={titleFor(product)}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      const img = e.currentTarget;
                      if (img.src !== FALLBACK_IMAGE) img.src = FALLBACK_IMAGE;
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
                  className="absolute top-3 right-3 z-10 w-10 h-10 rounded-full bg-[#0F3D2E] text-[#C9A86A] border border-[#C9A86A]/40 shadow-md flex items-center justify-center hover:bg-[#1A5C45] transition"
                >
                  <Heart size={16} fill="#C9A86A" className="text-[#C9A86A]" />
                </button>
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="absolute bottom-3 left-3 z-10 bg-white/95 backdrop-blur-md text-[#0F3D2E] text-[11px] font-semibold px-3 py-1.5 rounded-full border border-[#C9A86A]/25 flex items-center gap-1.5 hover:bg-white transition"
                >
                  <Eye size={12} /> {copy.view}
                </button>
              </div>

              <div className="p-4 flex flex-col flex-1">
                <div className="text-[11px] uppercase tracking-[0.12em] text-[#8B7355] font-medium">
                  {product.origin} • {product.category}
                </div>
                <h2 className="font-semibold text-[15px] text-[#0F3D2E] leading-snug mt-1.5 line-clamp-2 min-h-[42px]">
                  {titleFor(product)}
                </h2>
                <div className="flex items-center justify-between mt-auto pt-3 border-t border-[#C9A86A]/10 gap-2">
                  <div>
                    <div className="font-semibold text-[15px] text-[#0F3D2E] tabular-nums">
                      {formatPrice(product.price_thb, currency)}
                    </div>
                    <div className="text-[11px] text-emerald-700 font-medium flex items-center gap-1 mt-0.5">
                      <Leaf size={10} /> {copy.impact}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onAddToBag(product)}
                    disabled={product.stock === 0}
                    className="bg-[#0F3D2E] text-white rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 shadow-sm whitespace-nowrap shrink-0"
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
