import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowUp,
  ChevronDown,
  Compass,
  Heart,
  MessageCircle,
  Moon,
  Package,
  ShoppingBag,
  Sparkles,
  Store,
  Sun,
  X,
} from 'lucide-react';
import { translations, type Lang } from '../lib/i18n';
import { getConciergeLocale } from '../lib/conciergeLocale';
import { ConciergePanel } from './ConciergeChat';

export type DockView = 'home' | 'marketplace' | 'wishlist' | 'orders';

interface OneHandNavBarProps {
  currentView: string;
  lang: Lang;
  theme: 'light' | 'dark';
  wishlistCount: number;
  cartCount: number;
  conciergeOpen: boolean;
  onConciergeOpenChange: (open: boolean) => void;
  onSelectView: (view: DockView) => void;
  onOpenBag: () => void;
  onToggleTheme: () => void;
}

interface HubLocale {
  hubLabel: string;
  navTab: string;
  chatTab: string;
  lightLabel: string;
  darkLabel: string;
  askConcierge: string;
}

const HUB_COPY: Record<Lang, HubLocale> = {
  EN: { hubLabel: 'Atelier Hub', navTab: 'Quick Nav', chatTab: 'Concierge', lightLabel: 'Light', darkLabel: 'Dark', askConcierge: 'Chat with Concierge' },
  TH: { hubLabel: 'เมนูมือเดียว', navTab: 'นำทางด่วน', chatTab: 'คอนเซียร์จ', lightLabel: 'สว่าง', darkLabel: 'มืด', askConcierge: 'คุยกับผู้ช่วยส่วนตัว' },
  FR: { hubLabel: 'Menu Pouce', navTab: 'Navigation', chatTab: 'Conciergerie', lightLabel: 'Clair', darkLabel: 'Sombre', askConcierge: 'Parler au Concierge' },
  JA: { hubLabel: 'ワンハンド', navTab: 'クイック操作', chatTab: 'コンシェルジュ', lightLabel: 'ライト', darkLabel: 'ダーク', askConcierge: 'コンシェルジュに相談' },
  ZH: { hubLabel: '单手捷径', navTab: '快捷导航', chatTab: '礼宾顾问', lightLabel: '浅色', darkLabel: '深色', askConcierge: '咨询私人礼宾' },
  KO: { hubLabel: '원핸드 허브', navTab: '빠른 이동', chatTab: '컨시어지', lightLabel: '라이트', darkLabel: '다크', askConcierge: '컨시어지 채팅' },
  ES: { hubLabel: 'Acceso Rápido', navTab: 'Navegar', chatTab: 'Concierge', lightLabel: 'Claro', darkLabel: 'Oscuro', askConcierge: 'Hablar con Concierge' },
  DE: { hubLabel: 'Daumen-Hub', navTab: 'Schnellwahl', chatTab: 'Concierge', lightLabel: 'Hell', darkLabel: 'Dunkel', askConcierge: 'Mit Concierge chatten' },
  IT: { hubLabel: 'Hub Rapido', navTab: 'Naviga', chatTab: 'Concierge', lightLabel: 'Chiaro', darkLabel: 'Scuro', askConcierge: 'Chat con Concierge' },
  PT: { hubLabel: 'Menu Rápido', navTab: 'Navegar', chatTab: 'Concierge', lightLabel: 'Claro', darkLabel: 'Escuro', askConcierge: 'Falar com Concierge' },
  AR: { hubLabel: 'لوحة سريعة', navTab: 'التنقل', chatTab: 'الكونسيرج', lightLabel: 'فاتح', darkLabel: 'داكن', askConcierge: 'تحدث مع الكونسيرج' },
  HI: { hubLabel: 'वन-हैंड हब', navTab: 'त्वरित नेविगेशन', chatTab: 'कंसीर्ज', lightLabel: 'लाइट', darkLabel: 'डार्क', askConcierge: 'कंसीर्ज से चैट करें' },
};

export default function OneHandNavBar({
  currentView,
  lang,
  theme,
  wishlistCount,
  cartCount,
  conciergeOpen,
  onConciergeOpenChange,
  onSelectView,
  onOpenBag,
  onToggleTheme,
}: OneHandNavBarProps) {
  const [drawerExpanded, setDrawerExpanded] = useState(false);
  const [showScrolledHint, setShowScrolledHint] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const t = translations[lang];
  const hubCopy = HUB_COPY[lang] || HUB_COPY.EN;
  const conciergeCopy = getConciergeLocale(lang);

  const isHubOpen = drawerExpanded || conciergeOpen;

  useEffect(() => {
    const onScroll = () => {
      setShowScrolledHint(window.scrollY > 180);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isHubOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerExpanded(false);
        onConciergeOpenChange(false);
      }
    };
    const onPointerDown = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setDrawerExpanded(false);
        onConciergeOpenChange(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('mousedown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousedown', onPointerDown);
    };
  }, [isHubOpen, onConciergeOpenChange]);

  const retractAll = () => {
    setDrawerExpanded(false);
    onConciergeOpenChange(false);
  };

  const handleToggleMainButton = () => {
    if (isHubOpen) {
      retractAll();
    } else {
      setDrawerExpanded(true);
    }
  };

  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setDrawerExpanded(false);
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

  const totalBadge = cartCount + wishlistCount;

  return (
    <div
      ref={containerRef}
      className="fixed bottom-4 end-4 sm:bottom-6 sm:end-6 z-40 flex flex-col items-end pb-safe-dock max-w-[calc(100vw-2rem)]"
    >
      <AnimatePresence>
        {isHubOpen && (
          <motion.div
            initial={prefersReducedMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="w-[min(365px,calc(100vw-2rem))] liquid-dock rounded-[26px] overflow-hidden mb-3 shadow-2xl"
          >
            {conciergeOpen ? (
              <ConciergePanel
                lang={lang}
                onClose={retractAll}
                navLabel={hubCopy.navTab}
                onBackToNav={() => {
                  onConciergeOpenChange(false);
                  setDrawerExpanded(true);
                }}
              />
            ) : (
              <nav aria-label="Retractable one-hand atelier navigation" className="p-3.5 space-y-3">
                {/* Hub Header */}
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-[#C9A86A]/20">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 rounded-full bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center">
                      <Compass size={14} />
                    </span>
                    <span className="text-xs font-bold tracking-[0.12em] text-[#0F3D2E] dark:text-[#FFF8E7] uppercase">
                      {hubCopy.hubLabel}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={onToggleTheme}
                      aria-label={theme === 'dark' ? hubCopy.lightLabel : hubCopy.darkLabel}
                      className="h-7 px-2.5 rounded-full bg-white/85 dark:bg-[#133628] border border-[#C9A86A]/30 text-[11px] font-semibold text-[#0F3D2E] dark:text-[#FFF8E7] inline-flex items-center gap-1 hover:bg-white dark:hover:bg-[#1B4A37] transition"
                    >
                      {theme === 'dark' ? <Sun size={12} className="text-[#C9A86A]" /> : <Moon size={12} className="text-[#0F3D2E]" />}
                      <span>{theme === 'dark' ? hubCopy.lightLabel : hubCopy.darkLabel}</span>
                    </button>
                    <button
                      type="button"
                      onClick={retractAll}
                      aria-label={conciergeCopy.close}
                      className="w-7 h-7 rounded-full bg-white/85 dark:bg-[#133628] border border-[#C9A86A]/25 text-[#0F3D2E] dark:text-[#FFF8E7] flex items-center justify-center hover:bg-white dark:hover:bg-[#1B4A37] transition"
                    >
                      <ChevronDown size={14} />
                    </button>
                  </div>
                </div>

                {/* Quick Nav Grid */}
                <div className="grid grid-cols-2 gap-2">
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
                          setDrawerExpanded(false);
                        }}
                        aria-current={active ? 'page' : undefined}
                        className={`liquid-pill flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold border transition ${
                          active
                            ? 'bg-[#0F3D2E] text-[#FFF8E7] border-[#0F3D2E] shadow-md'
                            : 'bg-white/85 dark:bg-[#113326] text-[#0F3D2E] dark:text-[#FFF8E7] border-[#C9A86A]/25 hover:bg-white dark:hover:bg-[#184434]'
                        }`}
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          <Icon
                            size={15}
                            fill={item.id === 'wishlist' && wishlistCount > 0 ? '#C9A86A' : 'none'}
                            className={
                              active || (item.id === 'wishlist' && wishlistCount > 0)
                                ? 'text-[#C9A86A] shrink-0'
                                : 'shrink-0'
                            }
                          />
                          <span className="truncate">{item.label}</span>
                        </span>
                        {typeof item.badge === 'number' && item.badge > 0 && (
                          <span
                            className={`min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0 ${
                              active ? 'bg-[#C9A86A] text-[#0F3D2E]' : 'bg-[#0F3D2E] text-[#C9A86A]'
                            }`}
                          >
                            {item.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}

                  {/* Bag shortcut */}
                  <button
                    type="button"
                    onClick={() => {
                      onOpenBag();
                      setDrawerExpanded(false);
                    }}
                    className="liquid-pill flex items-center justify-between gap-2 px-3.5 py-2.5 rounded-2xl text-xs font-semibold bg-white/85 dark:bg-[#113326] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 hover:bg-white dark:hover:bg-[#184434] transition"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <ShoppingBag size={15} className="text-[#C9A86A] shrink-0" />
                      <span className="truncate">{t.nav.bag}</span>
                    </span>
                    {cartCount > 0 && (
                      <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-[#0F3D2E] text-[#C9A86A] text-[10px] font-bold flex items-center justify-center tabular-nums shrink-0">
                        {cartCount}
                      </span>
                    )}
                  </button>
                </div>

                {/* Integrated Concierge Chat + Built-in Back to Top */}
                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => onConciergeOpenChange(true)}
                    className="liquid-pill flex-1 bg-[#0F3D2E] hover:bg-[#1A5C45] text-[#FFF8E7] border border-[#C9A86A]/45 rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-center justify-center gap-2 shadow-md transition"
                  >
                    <MessageCircle size={15} className="text-[#C9A86A]" />
                    <span className="truncate">{hubCopy.askConcierge}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBackToTop}
                    aria-label={t.nav.top}
                    title={t.nav.top}
                    className={`liquid-pill rounded-2xl px-3.5 py-2.5 text-xs font-semibold flex items-center gap-1.5 border transition shrink-0 ${
                      showScrolledHint
                        ? 'bg-[#C9A86A] text-[#0F3D2E] border-[#C9A86A] shadow-md'
                        : 'bg-white/90 dark:bg-[#113326] text-[#0F3D2E] dark:text-[#FFF8E7] border-[#C9A86A]/30 hover:bg-white dark:hover:bg-[#184434]'
                    }`}
                  >
                    <ArrowUp size={15} />
                    <span>{t.nav.top}</span>
                  </button>
                </div>
              </nav>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Single Unified Retractable All-in-One Pill / FAB */}
      <button
        type="button"
        onClick={handleToggleMainButton}
        aria-expanded={isHubOpen}
        aria-label={`${hubCopy.hubLabel} & ${conciergeCopy.fabLabel}`}
        className="liquid-pill bg-[#0F3D2E] hover:bg-[#1A5C45] text-[#FFF8E7] border border-[#C9A86A]/60 rounded-full ps-2 pe-3.5 py-2 shadow-2xl flex items-center gap-2 text-xs font-semibold tracking-wide transition whitespace-nowrap"
      >
        <span className="w-8 h-8 rounded-full bg-[#C9A86A] text-[#0F3D2E] flex items-center justify-center relative shrink-0 shadow-sm">
          {isHubOpen ? <X size={15} /> : <Sparkles size={15} />}
          {!isHubOpen && totalBadge > 0 && (
            <span className="absolute -top-1 -end-1 min-w-[16px] h-[16px] px-1 rounded-full bg-white text-[#0F3D2E] text-[9px] font-bold flex items-center justify-center border border-[#C9A86A] tabular-nums">
              {totalBadge}
            </span>
          )}
        </span>
        <span className="hidden xs:inline sm:inline">{hubCopy.hubLabel}</span>
        <span className="text-[#E8C99A] hidden sm:inline">• {conciergeCopy.fabLabel}</span>
      </button>
    </div>
  );
}
