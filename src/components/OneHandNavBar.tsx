import { useEffect, useState } from 'react';
import { ArrowUp, Heart, Package, ShoppingBag, Store } from 'lucide-react';
import { translations, type Lang } from '../lib/i18n';

export type DockView = 'home' | 'marketplace' | 'wishlist' | 'orders';

interface OneHandNavBarProps {
  currentView: string;
  lang: Lang;
  wishlistCount: number;
  cartCount: number;
  onSelectView: (view: DockView) => void;
  onOpenBag: () => void;
}

export default function OneHandNavBar({
  currentView,
  lang,
  wishlistCount,
  cartCount,
  onSelectView,
  onOpenBag,
}: OneHandNavBarProps) {
  const [showScrolledHint, setShowScrolledHint] = useState(false);
  const t = translations[lang];

  useEffect(() => {
    const onScroll = () => {
      setShowScrolledHint(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navItems: {
    id: 'marketplace' | 'wishlist' | 'orders';
    label: string;
    icon: typeof Store;
    badge?: number;
  }[] = [
    { id: 'marketplace', label: t.nav.marketplace, icon: Store },
    { id: 'wishlist', label: t.nav.wishlist, icon: Heart, badge: wishlistCount },
    { id: 'orders', label: t.nav.orders, icon: Package },
  ];

  return (
    <nav
      aria-label="One-hand quick navigation"
      className="fixed bottom-0 inset-x-0 z-40 pointer-events-none pb-safe-dock px-3 sm:px-6 flex justify-center"
    >
      <div className="pointer-events-auto liquid-dock rounded-full p-1.5 flex items-center gap-1 sm:gap-1.5 max-w-full overflow-x-auto scrollbar-none">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active =
            currentView === item.id ||
            (item.id === 'marketplace' && (currentView === 'home' || currentView === 'product'));
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onSelectView(item.id);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
              aria-current={active ? 'page' : undefined}
              className={`liquid-pill relative flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#0F3D2E] text-[#FFF8E7] shadow-md'
                  : 'text-[#0F3D2E]/80 hover:text-[#0F3D2E] hover:bg-white/70'
              }`}
            >
              <Icon
                size={15}
                fill={item.id === 'wishlist' && wishlistCount > 0 ? '#C9A86A' : 'none'}
                className={
                  active
                    ? 'text-[#C9A86A]'
                    : item.id === 'wishlist' && wishlistCount > 0
                      ? 'text-[#C9A86A]'
                      : ''
                }
              />
              <span className="hidden xs:inline sm:inline">{item.label}</span>
              {typeof item.badge === 'number' && item.badge > 0 && (
                <span
                  className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums ${
                    active ? 'bg-[#C9A86A] text-[#0F3D2E]' : 'bg-[#0F3D2E] text-[#C9A86A]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Bag button */}
        <button
          type="button"
          onClick={onOpenBag}
          aria-label={`${t.nav.bag}, ${cartCount}`}
          className="liquid-pill relative flex items-center gap-1.5 px-3 sm:px-4 py-2.5 rounded-full text-[11px] sm:text-xs font-semibold bg-white/80 text-[#0F3D2E] border border-[#C9A86A]/25 hover:bg-white whitespace-nowrap shrink-0"
        >
          <ShoppingBag size={15} className="text-[#C9A86A]" />
          <span className="hidden sm:inline">{t.nav.bag}</span>
          {cartCount > 0 && (
            <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F3D2E] text-[#C9A86A] text-[10px] font-bold flex items-center justify-center tabular-nums">
              {cartCount}
            </span>
          )}
        </button>

        {/* Built-in Back to Top Button */}
        <button
          type="button"
          onClick={handleBackToTop}
          aria-label={t.nav.top}
          title={t.nav.top}
          className={`liquid-pill flex items-center gap-1 px-3 sm:px-3.5 py-2.5 rounded-full text-[11px] sm:text-xs font-semibold whitespace-nowrap shrink-0 transition ${
            showScrolledHint
              ? 'bg-[#C9A86A] text-[#0F3D2E] shadow-md'
              : 'bg-[#FFF8E8]/90 text-[#0F3D2E]/80 border border-[#C9A86A]/30 hover:bg-white'
          }`}
        >
          <ArrowUp size={15} />
          <span className="hidden md:inline">{t.nav.top}</span>
        </button>
      </div>
    </nav>
  );
}
