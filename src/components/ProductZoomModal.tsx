import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, ShoppingBag, X, ZoomIn, ZoomOut } from 'lucide-react';
import type { Lang } from '../lib/i18n';
import { FALLBACK_LEOPARD_IMAGE } from '../lib/productAssets';

interface ProductZoomModalProps {
  isOpen: boolean;
  images: string[];
  initialIndex: number;
  title: string;
  origin: string;
  priceFormatted: string;
  addToBagLabel: string;
  outOfStock: boolean;
  lang: Lang;
  onClose: () => void;
  onAddToBag: () => void;
  onIndexChange?: (idx: number) => void;
}

interface ZoomLocale {
  badge: string;
  zoomHint: string;
  closeLabel: string;
  prevLabel: string;
  nextLabel: string;
}

const ZOOM_COPY: Record<Lang, ZoomLocale> = {
  EN: {
    badge: 'ATELIER HIGH-RES INSPECTOR',
    zoomHint: 'Move pointer to inspect texture • Click zoom level for macro detail',
    closeLabel: 'Close high-resolution preview',
    prevLabel: 'Previous angle',
    nextLabel: 'Next angle',
  },
  TH: {
    badge: 'โหมดซูมความละเอียดสูง',
    zoomHint: 'เลื่อนเมาส์เพื่อดูเนื้อผ้าอย่างละเอียด • กดปุ่มซูมเพื่อขยายเพิ่ม',
    closeLabel: 'ปิดหน้าต่างซูมภาพความละเอียดสูง',
    prevLabel: 'มุมก่อนหน้า',
    nextLabel: 'มุมถัดไป',
  },
  FR: {
    badge: 'INSPECTION HAUTE RÉSOLUTION',
    zoomHint: 'Déplacez le curseur pour inspecter la soie • Cliquez pour changer le zoom',
    closeLabel: 'Fermer l’aperçu haute résolution',
    prevLabel: 'Vue précédente',
    nextLabel: 'Vue suivante',
  },
  JA: {
    badge: '高精細ズームインスペクター',
    zoomHint: 'ポインターで質感を細部まで確認 • 倍率ボタンで拡大調整',
    closeLabel: '高解像度プレビューを閉じる',
    prevLabel: '前の画像',
    nextLabel: '次の画像',
  },
  ZH: {
    badge: '工坊高清细节鉴赏',
    zoomHint: '移动光标细节览纹理 • 点击倍率切换微距缩放',
    closeLabel: '关闭高清大图预览',
    prevLabel: '上一角度',
    nextLabel: '下一角度',
  },
  KO: {
    badge: '고해상도 아틀리에 인스펙터',
    zoomHint: '포인터를 움직여 소재 디테일을 확인하세요 • 배율 전환 가능',
    closeLabel: '고해상도 미리보기 닫기',
    prevLabel: '이전 각도',
    nextLabel: '다음 각도',
  },
  ES: {
    badge: 'INSPECTOR ALTA RESOLUCIÓN',
    zoomHint: 'Mueve el cursor para inspeccionar el tejido • Cambia el nivel de zoom',
    closeLabel: 'Cerrar vista de alta resolución',
    prevLabel: 'Ángulo anterior',
    nextLabel: 'Siguiente ángulo',
  },
  DE: {
    badge: 'HOCHAUFLÖSUNG-INSPEKTOR',
    zoomHint: 'Maus bewegen für Texturdetails • Zoomstufe per Klick wählen',
    closeLabel: 'Hochauflösende Vorschau schließen',
    prevLabel: 'Vorherige Ansicht',
    nextLabel: 'Nächste Ansicht',
  },
  IT: {
    badge: 'ISPETTORE ALTA RISOLUZIONE',
    zoomHint: 'Muovi il cursore per ammirare i dettagli • Seleziona il livello di zoom',
    closeLabel: 'Chiudi anteprima ad alta risoluzione',
    prevLabel: 'Angolazione precedente',
    nextLabel: 'Angolazione successiva',
  },
  PT: {
    badge: 'INSPETOR ALTA RESOLUÇÃO',
    zoomHint: 'Mova o cursor para ver a textura • Clique para alternar o zoom',
    closeLabel: 'Fechar visualização em alta resolução',
    prevLabel: 'Ângulo anterior',
    nextLabel: 'Próximo ângulo',
  },
  AR: {
    badge: 'معاينة فائقة الدقة',
    zoomHint: 'حرّك المؤشر لتفحص النسيج • اضغط لتبديل مستوى التكبير',
    closeLabel: 'إغلاق المعاينة عالية الدقة',
    prevLabel: 'الزاوية السابقة',
    nextLabel: 'الزاوية التالية',
  },
  HI: {
    badge: 'उच्च-रिज़ॉल्यूशन इंस्पेक्टर',
    zoomHint: 'बनावट देखने के लिए पॉइंटर घुमाएँ • मैक्रो विवरण के लिए ज़ूम बदलें',
    closeLabel: 'उच्च-रिज़ॉल्यूशन पूर्वावलोकन बंद करें',
    prevLabel: 'पिछला कोण',
    nextLabel: 'अगला कोण',
  },
};

export default function ProductZoomModal(props: ProductZoomModalProps) {
  if (!props.isOpen) return null;
  const safeImages = props.images.length > 0 ? props.images : [FALLBACK_LEOPARD_IMAGE];
  return (
    <ProductZoomModalInner
      key={`${props.initialIndex}-${safeImages.join('|')}`}
      {...props}
      safeImages={safeImages}
    />
  );
}

function ProductZoomModalInner({
  safeImages,
  initialIndex,
  title,
  origin,
  priceFormatted,
  addToBagLabel,
  outOfStock,
  lang,
  onClose,
  onAddToBag,
  onIndexChange,
}: ProductZoomModalProps & { safeImages: string[] }) {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), safeImages.length - 1),
  );
  const [zoomScale, setZoomScale] = useState<1 | 2 | 3>(2);
  const [originPos, setOriginPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight' && safeImages.length > 1) {
        const next = (index + 1) % safeImages.length;
        setIndex(next);
        onIndexChange?.(next);
      } else if (e.key === 'ArrowLeft' && safeImages.length > 1) {
        const next = (index - 1 + safeImages.length) % safeImages.length;
        setIndex(next);
        onIndexChange?.(next);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [index, safeImages.length, onClose, onIndexChange]);

  const copy = ZOOM_COPY[lang] || ZOOM_COPY.EN;
  const currentImg = safeImages[index] || safeImages[0];

  const stepIndex = (delta: number) => {
    const next = (index + delta + safeImages.length) % safeImages.length;
    setIndex(next);
    onIndexChange?.(next);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6"
    >
      <div
        className="absolute inset-0 bg-[#071A13]/85 backdrop-blur-md"
        onClick={onClose}
        aria-hidden="true"
      />

      <div className="relative w-full max-w-5xl max-h-[92vh] liquid-glass rounded-[28px] shadow-2xl border border-[#C9A86A]/40 overflow-hidden flex flex-col">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-[#0F3D2E] text-[#FFF8E7] border-b border-[#C9A86A]/25">
          <div className="min-w-0">
            <div className="text-[10px] font-bold tracking-[0.16em] text-[#C9A86A] uppercase">
              {copy.badge} • {origin}
            </div>
            <h2 className="font-display text-lg sm:text-xl font-medium truncate">{title}</h2>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {([1, 2, 3] as const).map((level) => (
              <button
                key={level}
                type="button"
                onClick={() => setZoomScale(level)}
                className={`px-2.5 py-1.5 rounded-full text-xs font-bold transition flex items-center gap-1 ${
                  zoomScale === level
                    ? 'bg-[#C9A86A] text-[#0F3D2E] shadow-sm'
                    : 'bg-white/10 text-[#FFF8E7] hover:bg-white/20'
                }`}
              >
                {level === 1 ? <ZoomOut size={12} /> : <ZoomIn size={12} />}
                {level}×
              </button>
            ))}
            <button
              type="button"
              onClick={onClose}
              aria-label={copy.closeLabel}
              className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 text-[#FFF8E7] flex items-center justify-center transition"
            >
              <X size={16} />
            </button>
          </div>
        </div>

        {/* High-res interactive canvas */}
        <div className="relative flex-1 min-h-[280px] sm:min-h-[420px] max-h-[64vh] bg-[#FFF8E8] dark:bg-[#081F17] overflow-hidden flex items-center justify-center select-none">
          <div
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setOriginPos({
                x: Math.max(0, Math.min(100, x)),
                y: Math.max(0, Math.min(100, y)),
              });
            }}
            onClick={() => setZoomScale((s) => (s === 1 ? 2 : s === 2 ? 3 : 1))}
            className={`w-full h-full flex items-center justify-center overflow-hidden ${
              zoomScale > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          >
            <img
              src={currentImg}
              alt={title}
              onError={(e) => {
                if (e.currentTarget.src !== FALLBACK_LEOPARD_IMAGE) {
                  e.currentTarget.src = FALLBACK_LEOPARD_IMAGE;
                }
              }}
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: `${originPos.x}% ${originPos.y}%`,
              }}
              className="max-h-[64vh] w-full h-full object-contain transition-transform duration-150 ease-out"
            />
          </div>

          {safeImages.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepIndex(-1);
                }}
                aria-label={copy.prevLabel}
                className="absolute start-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass text-[#0F3D2E] dark:text-[#FFF8E7] flex items-center justify-center shadow-lg hover:scale-105 transition"
              >
                <ChevronLeft size={18} />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  stepIndex(1);
                }}
                aria-label={copy.nextLabel}
                className="absolute end-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full liquid-glass text-[#0F3D2E] dark:text-[#FFF8E7] flex items-center justify-center shadow-lg hover:scale-105 transition"
              >
                <ChevronRight size={18} />
              </button>
            </>
          )}

          <div className="pointer-events-none absolute bottom-3 left-1/2 -translate-x-1/2 bg-[#0F3D2E]/85 text-[#FFF8E7] backdrop-blur-md px-3.5 py-1.5 rounded-full text-[11px] font-medium whitespace-nowrap max-w-[92%] truncate border border-[#C9A86A]/30">
            {copy.zoomHint}
          </div>
        </div>

        {/* Footer thumbnails + quick buy */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#FFFBF0] dark:bg-[#0D281E] border-t border-[#C9A86A]/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto max-w-full">
            {safeImages.slice(0, 6).map((thumb, idx) => (
              <button
                key={`${thumb}-${idx}`}
                type="button"
                onClick={() => {
                  setIndex(idx);
                  onIndexChange?.(idx);
                }}
                className={`w-12 h-12 rounded-xl overflow-hidden border-2 shrink-0 transition ${
                  index === idx
                    ? 'border-[#0F3D2E] dark:border-[#C9A86A] ring-2 ring-[#C9A86A]/40'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={thumb}
                  alt=""
                  onError={(e) => {
                    if (e.currentTarget.src !== FALLBACK_LEOPARD_IMAGE) {
                      e.currentTarget.src = FALLBACK_LEOPARD_IMAGE;
                    }
                  }}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 ml-auto">
            <span className="font-display text-xl font-semibold text-[#0F3D2E] dark:text-[#FFF8E7] tabular-nums">
              {priceFormatted}
            </span>
            <button
              type="button"
              disabled={outOfStock}
              onClick={onAddToBag}
              className="liquid-pill bg-[#0F3D2E] text-white hover:bg-[#1A5C45] disabled:opacity-40 rounded-full px-5 py-2.5 text-xs font-semibold inline-flex items-center gap-2 shadow-md transition whitespace-nowrap"
            >
              <ShoppingBag size={14} /> {addToBagLabel}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
