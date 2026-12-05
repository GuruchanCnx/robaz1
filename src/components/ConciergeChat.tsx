import { useEffect, useRef, useState, type FormEvent } from 'react';
import { RotateCcw, Send, Sparkles, X } from 'lucide-react';
import type { Lang } from '../lib/i18n';
import { getConciergeLocale, type ConciergeMessage } from '../lib/conciergeLocale';

interface ConciergePanelProps {
  lang: Lang;
  onClose: () => void;
  onBackToNav?: () => void;
  navLabel?: string;
}

const STORAGE_MESSAGES_KEY = 'rosette_concierge_messages_v1';

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitialMessage(lang: Lang): ConciergeMessage {
  return {
    id: 'concierge-welcome',
    sender: 'concierge',
    text: getConciergeLocale(lang).greeting,
    timestamp: formatClock(new Date()),
  };
}

function generateSimulatedReply(input: string, lang: Lang): string {
  const q = input.toLowerCase();
  const { replies } = getConciergeLocale(lang);

  if (/ship|deliver|track|express|days|ส่ง|จัดส่ง|livraison|配送|物流|배송|envío|versand|spediz|شحن|शिपि/.test(q)) {
    return replies.shipping;
  }
  if (/pay|promptpay|shopify|currency|price|บาท|ชำระ|ราคา|paiement|devise|通貨|货币|결제|divis|عمل|मुद्र/.test(q)) {
    return replies.payment;
  }
  if (/size|fit|silk|care|material|wash|ขนาด|ผ้าไหม|ดูแล|taille|soie|サイズ|尺码|사이즈|talla|größ|tagli|مقاس|साइज़/.test(q)) {
    return replies.sizing;
  }
  if (/leopard|conservation|fund|donate|3%|เสือดาว|อนุรักษ์|บริจาค|léopard|don|ヒョウ|豹|표범|नमर|تندुआ/.test(q)) {
    return replies.conservation;
  }
  if (/wishlist|save|heart|รายการโปรด|หัวใจ|envie|ウィッシュ|心愿|위시|أمني|विश/.test(q)) {
    return replies.wishlist;
  }
  return replies.fallback;
}

function createMessage(sender: 'concierge' | 'user', text: string, suffix = ''): ConciergeMessage {
  return {
    id: `${sender}-${Date.now()}${suffix}`,
    sender,
    text,
    timestamp: formatClock(new Date()),
  };
}

export function ConciergePanel({ lang, onClose, onBackToNav, navLabel }: ConciergePanelProps) {
  const [messages, setMessages] = useState<ConciergeMessage[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_MESSAGES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as ConciergeMessage[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Ignore storage read failure
    }
    return [getInitialMessage(lang)];
  });

  const [draft, setDraft] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const replyTimerRef = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // Ignore storage write failure
    }
  }, [messages]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isReplying]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const copy = getConciergeLocale(lang);

  const sendMessage = (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed) return;

    const userMsg = createMessage('user', trimmed);
    const replyText = generateSimulatedReply(trimmed, lang);

    setMessages((prev) => [...prev, userMsg]);
    setDraft('');
    setIsReplying(true);

    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }

    replyTimerRef.current = window.setTimeout(() => {
      const replyMsg = createMessage('concierge', replyText, '-reply');
      setMessages((prev) => [...prev, replyMsg]);
      setIsReplying(false);
    }, 550);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    sendMessage(draft);
  };

  const handleReset = () => {
    if (replyTimerRef.current !== null) {
      window.clearTimeout(replyTimerRef.current);
    }
    setIsReplying(false);
    setMessages([getInitialMessage(lang)]);
  };

  return (
    <section
      aria-label={copy.headerTitle}
      className="flex flex-col h-[min(430px,calc(100vh-11rem))] overflow-hidden"
    >
      {/* Header */}
      <div className="bg-[#0F3D2E] text-[#FFF8E7] px-4 py-3 flex items-center justify-between gap-2 border-b border-[#C9A86A]/25">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-full bg-[#C9A86A] text-[#0F3D2E] flex items-center justify-center shrink-0">
            <Sparkles size={15} />
          </div>
          <div className="min-w-0">
            <h2 className="font-display text-base font-medium leading-tight truncate">{copy.headerTitle}</h2>
            <p className="text-[10px] text-[#E8C99A]/85 truncate">{copy.headerSubtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          {onBackToNav && (
            <button
              type="button"
              onClick={onBackToNav}
              className="px-2.5 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#E8C99A] text-[10px] font-semibold transition whitespace-nowrap"
            >
              ← {navLabel || 'Nav'}
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            aria-label={copy.reset}
            title={copy.reset}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF8E7] flex items-center justify-center transition"
          >
            <RotateCcw size={13} />
          </button>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF8E7] flex items-center justify-center transition"
          >
            <X size={14} />
          </button>
        </div>
      </div>

      {/* Messages */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3.5 space-y-3 bg-[#FFFBF0]/90 dark:bg-[#081C14]/95">
        {messages.map((m) => (
          <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2 text-[13px] leading-relaxed shadow-sm ${
                m.sender === 'user'
                  ? 'bg-[#0F3D2E] text-[#FFF8E7] rounded-br-sm'
                  : 'bg-white dark:bg-[#113326] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-bl-sm'
              }`}
            >
              {m.text}
            </div>
            <span className="text-[10px] text-[#8B7355] dark:text-[#D4B98A]/70 mt-1 px-1 tabular-nums">{m.timestamp}</span>
          </div>
        ))}

        {isReplying && (
          <div className="flex items-start">
            <div className="bg-white dark:bg-[#113326] text-[#8B7355] dark:text-[#D4B98A] border border-[#C9A86A]/25 rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs italic">
              {copy.typing}
            </div>
          </div>
        )}

        {messages.length <= 2 && !isReplying && (
          <div className="pt-1 flex flex-wrap gap-1.5">
            {copy.quickPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => sendMessage(prompt)}
                className="text-[11px] font-medium text-[#0F3D2E] dark:text-[#FFF8E7] bg-white dark:bg-[#13382A] hover:bg-[#FFF8E8] dark:hover:bg-[#1A4B38] border border-[#C9A86A]/35 rounded-full px-3 py-1.5 transition whitespace-nowrap"
              >
                {prompt}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Composer */}
      <form
        onSubmit={handleSubmit}
        className="p-2.5 bg-white/95 dark:bg-[#0D281E] border-t border-[#C9A86A]/20 flex items-center gap-2"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={copy.placeholder}
          aria-label={copy.placeholder}
          className="flex-1 min-w-0 bg-[#FFFBF0] dark:bg-[#071A13] border border-[#C9A86A]/30 rounded-full px-3.5 py-2 text-[13px] text-[#0F3D2E] dark:text-[#FFF8E7] placeholder:text-[#8B7355]/70 dark:placeholder:text-[#D4B98A]/55 focus:outline-none focus:border-[#0F3D2E] dark:focus:border-[#C9A86A]"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={copy.send}
          className="w-9 h-9 rounded-full bg-[#0F3D2E] text-[#C9A86A] hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition shrink-0"
        >
          <Send size={15} />
        </button>
      </form>
    </section>
  );
}
