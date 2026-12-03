import { useEffect, useRef, useState, type FormEvent } from 'react';
import { MessageCircle, RotateCcw, Send, Sparkles, X } from 'lucide-react';
import type { Lang } from '../lib/i18n';

export interface ConciergeMessage {
  id: string;
  sender: 'concierge' | 'user';
  text: string;
  timestamp: string;
}

interface ConciergeChatProps {
  lang: Lang;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
}

const STORAGE_MESSAGES_KEY = 'rosette_concierge_messages_v1';

function formatClock(date: Date): string {
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function getInitialMessage(lang: Lang): ConciergeMessage {
  const greetings: Record<Lang, string> = {
    EN: 'Welcome to Maison Rosette Concierge. Ask about sizing, international delivery, PromptPay & currency sync, or bespoke atelier pieces.',
    TH: 'ยินดีต้อนรับสู่บริการผู้ช่วยส่วนตัว Maison Rosette สอบถามเรื่องขนาด การจัดส่งทั่วโลก การชำระเงิน PromptPay หรือชิ้นงานพิเศษได้เลยค่ะ',
    FR: 'Bienvenue chez Maison Rosette Concierge. Demandez conseil sur les tailles, la livraison internationale, PromptPay ou nos pièces d’atelier.',
  };
  return {
    id: 'concierge-welcome',
    sender: 'concierge',
    text: greetings[lang],
    timestamp: formatClock(new Date()),
  };
}

function generateSimulatedReply(input: string, lang: Lang): string {
  const q = input.toLowerCase();

  if (/ship|deliver|track|express|days|ส่ง|จัดส่ง|livraison/.test(q)) {
    return lang === 'TH'
      ? 'เราจัดส่งด่วนแบบมีประกันทั่วโลกภายใน 2–4 วันทำการ และฟรีค่าจัดส่งเมื่อยอดสั่งซื้อครบ 5,000 บาทค่ะ'
      : lang === 'FR'
        ? 'Nous expédions avec assurance internationale en 2 à 4 jours ouvrés, avec livraison offerte dès 120 €.'
        : 'We offer insured global express delivery in 2–4 business days, complimentary on orders over $140 (or 5,000 THB).';
  }

  if (/pay|promptpay|shopify|currency|price|บาท|ชำระ|ราคา|paiement|devise/.test(q)) {
    return lang === 'TH'
      ? 'ราคาทั้งหมดอัปเดตตามสกุลเงินที่เลือกและชำระผ่าน Shopify Checkout ได้ทันที รวมถึงรองรับ PromptPay QR สำหรับประเทศไทยค่ะ'
      : lang === 'FR'
        ? 'Tous les prix sont synchronisés avec votre devise sélectionnée via Shopify Checkout, avec PromptPay QR disponible pour la Thaïlande.'
        : 'All storefront prices sync directly to your selected currency at Shopify Checkout, and PromptPay QR is available for instant Thai banking payments.';
  }

  if (/size|fit|silk|care|material|wash|ขนาด|ผ้าไหม|ดูแล|taille|soie/.test(q)) {
    return lang === 'TH'
      ? 'ผ้าไหมพิมพ์ลายของเรามีขนาดตามมาตรฐานฝรั่งเศส-ไทย แนะนำให้ซักแห้งเท่านั้นเพื่อถนอมสีธรรมชาติและเส้นใยค่ะ'
      : lang === 'FR'
        ? 'Nos pièces en soie taillent selon les standards franco-thaïs. Un nettoyage à sec délicat est recommandé pour préserver les teintures botaniques.'
        : 'Our hand-block printed silk pieces follow true Franco-Thai atelier sizing. We recommend specialist dry cleaning to preserve the natural botanical dyes.';
  }

  if (/leopard|conservation|fund|donate|3%|เสือดาว|อนุรักษ์|บริจาค|léopard|don/.test(q)) {
    return lang === 'TH'
      ? '3% ของทุกยอดขายจะถูกส่งต่อให้กองทุนอนุรักษ์เสือดาวป่าและบันทึกในหน้า Impact แบบโปร่งใสพร้อมใบเสร็จ PDF ค่ะ'
      : lang === 'FR'
        ? '3 % de chaque commande sont reversés au Fonds de Préservation du Léopard et enregistrés sur votre reçu PDF et notre registre Impact.'
        : '3% of every order goes directly to the Leopard Preservation Fund, automatically itemized on your PDF receipt and recorded on our Conservation Ledger.';
  }

  if (/wishlist|save|heart|รายการโปรด|หัวใจ|envie/.test(q)) {
    return lang === 'TH'
      ? 'คุณสามารถกดไอคอนหัวใจบนสินค้าเพื่อเก็บไว้ในหน้ารายการโปรด และย้ายเข้ากระเป๋าได้ทุกเมื่อค่ะ'
      : lang === 'FR'
        ? 'Appuyez sur le cœur sur n’importe quelle pièce pour la conserver dans votre Liste d’Envies et l’ajouter au panier plus tard.'
        : 'Tap the Heart icon on any product card or detail page to save pieces in your Wishlist—your selections remain saved even if you refresh.';
  }

  return lang === 'TH'
    ? 'ขอบคุณที่ติดต่อผู้ช่วยส่วนตัวค่ะ เจ้าหน้าที่อะเทลิเยร์ของเราพร้อมช่วยแนะนำสินค้า การสั่งจองชิ้นลิมิเต็ด หรือคำสั่งซื้อของคุณเพิ่มเติมค่ะ'
    : lang === 'FR'
      ? 'Merci pour votre message. Un conseiller Maison Rosette est à votre disposition pour les réservations privées, disponibilités d’atelier ou votre commande.'
      : 'Thank you for reaching out. Our Bangkok–Paris client desk can help with private reservations, limited-edition stock checks, or order care—let us know what piece caught your eye.';
}

function createMessage(sender: 'concierge' | 'user', text: string, suffix = ''): ConciergeMessage {
  return {
    id: `${sender}-${Date.now()}${suffix}`,
    sender,
    text,
    timestamp: formatClock(new Date()),
  };
}

export default function ConciergeChat({ lang, isOpen, onOpenChange }: ConciergeChatProps) {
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
    if (isOpen && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isOpen, isReplying]);

  useEffect(() => {
    return () => {
      if (replyTimerRef.current !== null) {
        window.clearTimeout(replyTimerRef.current);
      }
    };
  }, []);

  const copy = {
    EN: {
      fabLabel: 'Chat with Concierge',
      headerTitle: 'Rosette Concierge',
      headerSubtitle: 'Private Atelier Desk • Bangkok & Paris',
      placeholder: 'Ask about sizing, shipping, pieces...',
      send: 'Send message',
      reset: 'Reset conversation',
      close: 'Close concierge chat',
      typing: 'Concierge is replying…',
      quickPrompts: ['Shipping times?', 'PromptPay & currencies', '3% Leopard Fund'],
    },
    TH: {
      fabLabel: 'แชทกับคอนเซียร์จ',
      headerTitle: 'ผู้ช่วยส่วนตัว Rosette',
      headerSubtitle: 'ห้องเสื้อส่วนตัว • กรุงเทพฯ และปารีส',
      placeholder: 'พิมพ์ข้อความสอบถาม...',
      send: 'ส่งข้อความ',
      reset: 'เริ่มบทสนทนาใหม่',
      close: 'ปิดหน้าต่างแชท',
      typing: 'คอนเซียร์จกำลังตอบกลับ…',
      quickPrompts: ['ระยะเวลาจัดส่ง?', 'PromptPay และสกุลเงิน', 'กองทุนเสือดาว 3%'],
    },
    FR: {
      fabLabel: 'Discuter avec la Conciergerie',
      headerTitle: 'Conciergerie Rosette',
      headerSubtitle: 'Service Client Privé • Bangkok & Paris',
      placeholder: 'Écrivez votre message…',
      send: 'Envoyer',
      reset: 'Réinitialiser la conversation',
      close: 'Fermer la conciergerie',
      typing: 'La conciergerie rédige…',
      quickPrompts: ['Délais de livraison ?', 'PromptPay & devises', 'Fonds Léopard 3%'],
    },
  }[lang];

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
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end">
      {isOpen && (
        <section
          aria-label={copy.headerTitle}
          className="w-[min(370px,calc(100vw-2rem))] h-[min(490px,calc(100vh-3rem))] bg-[#FFFBF0] rounded-[24px] shadow-2xl border border-[#C9A86A]/35 flex flex-col overflow-hidden mb-3"
        >
          {/* Header */}
          <div className="bg-[#0F3D2E] text-[#FFF8E7] px-4 py-3.5 flex items-center justify-between gap-2 border-b border-[#C9A86A]/25">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#C9A86A] text-[#0F3D2E] flex items-center justify-center shrink-0">
                <Sparkles size={16} />
              </div>
              <div className="min-w-0">
                <h2 className="font-display text-lg font-medium leading-tight truncate">{copy.headerTitle}</h2>
                <p className="text-[11px] text-[#E8C99A]/85 truncate">{copy.headerSubtitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleReset}
                aria-label={copy.reset}
                title={copy.reset}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF8E7] flex items-center justify-center transition"
              >
                <RotateCcw size={14} />
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label={copy.close}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-[#FFF8E7] flex items-center justify-center transition"
              >
                <X size={16} />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#FFFBF0]">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === 'user' ? 'items-end' : 'items-start'}`}>
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed shadow-sm ${
                    m.sender === 'user'
                      ? 'bg-[#0F3D2E] text-[#FFF8E7] rounded-br-sm'
                      : 'bg-white text-[#0F3D2E] border border-[#C9A86A]/25 rounded-bl-sm'
                  }`}
                >
                  {m.text}
                </div>
                <span className="text-[10px] text-[#8B7355] mt-1 px-1 tabular-nums">{m.timestamp}</span>
              </div>
            ))}

            {isReplying && (
              <div className="flex items-start">
                <div className="bg-white text-[#8B7355] border border-[#C9A86A]/25 rounded-2xl rounded-bl-sm px-3.5 py-2 text-xs italic">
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
                    className="text-[11px] font-medium text-[#0F3D2E] bg-white hover:bg-[#FFF8E8] border border-[#C9A86A]/35 rounded-full px-3 py-1.5 transition whitespace-nowrap"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Composer */}
          <form onSubmit={handleSubmit} className="p-3 bg-white border-t border-[#C9A86A]/20 flex items-center gap-2">
            <input
              type="text"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={copy.placeholder}
              aria-label={copy.placeholder}
              className="flex-1 bg-[#FFFBF0] border border-[#C9A86A]/30 rounded-full px-3.5 py-2 text-[13px] text-[#0F3D2E] placeholder:text-[#8B7355]/70 focus:outline-none focus:border-[#0F3D2E]"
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
      )}

      {/* Floating Action Button */}
      <button
        type="button"
        onClick={() => onOpenChange(!isOpen)}
        aria-expanded={isOpen}
        aria-label={copy.fabLabel}
        className="bg-[#0F3D2E] hover:bg-[#1A5C45] text-[#FFF8E7] border border-[#C9A86A]/50 rounded-full px-4 py-3 shadow-xl flex items-center gap-2.5 text-xs font-semibold tracking-wide transition active:scale-95 whitespace-nowrap shrink-0"
      >
        <span className="w-6 h-6 rounded-full bg-[#C9A86A] text-[#0F3D2E] flex items-center justify-center shrink-0">
          {isOpen ? <X size={14} /> : <MessageCircle size={14} />}
        </span>
        <span>{copy.fabLabel}</span>
      </button>
    </div>
  );
}
