import { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Download, Leaf, LogIn, Package, Receipt, ShoppingBag, Truck, XCircle } from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../lib/currencies';
import { fetchOrdersFromFirestore, type OrderRecord } from '../lib/firestoreService';
import type { Lang } from '../lib/i18n';
import { generateReceiptPDF } from '../lib/pdf';
import { useFirebase } from './FirebaseProvider';

interface MyOrdersSectionProps {
  lang: Lang;
  currency: CurrencyCode;
  onBrowseMarketplace: () => void;
  toast: (msg: string) => void;
}

export default function MyOrdersSection({
  lang,
  currency,
  onBrowseMarketplace,
  toast,
}: MyOrdersSectionProps) {
  const { user, authReady, signIn } = useFirebase();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const list = await fetchOrdersFromFirestore(user.uid, false);
        if (active) setOrders(list);
      } catch {
        if (active) toast('Could not load order history');
      } finally {
        if (active) setLoading(false);
      }
    };
    void load();
    return () => {
      active = false;
    };
  }, [authReady, user, toast]);

  const copy = {
    EN: {
      eyebrow: 'PRIVATE CLIENT LEDGER',
      title: 'My Orders & Receipts',
      subtitle: 'Track fulfillment status, conservation donations, and download official PDF receipts.',
      signInTitle: 'Sign in to view your orders',
      signInDesc: 'Use Google Sign-In to securely access your Rosette Bazaar order history and PDF receipts.',
      signInBtn: 'Sign in with Google',
      emptyTitle: 'No orders yet',
      emptyDesc: 'Once you complete checkout, your order details and 3% Leopard Fund impact receipt will appear here.',
      browse: 'Explore Marketplace',
      downloadPdf: 'Download PDF',
      donation: 'Leopard Fund (3%)',
      total: 'Total Paid',
    },
    TH: {
      eyebrow: 'ประวัติการสั่งซื้อส่วนตัว',
      title: 'คำสั่งซื้อและใบเสร็จของฉัน',
      subtitle: 'ติดตามสถานะการจัดส่ง ยอดบริจาคเพื่อการอนุรักษ์ และดาวน์โหลดใบเสร็จ PDF',
      signInTitle: 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อของคุณ',
      signInDesc: 'เข้าสู่ระบบด้วย Google เพื่อดูประวัติการสั่งซื้อและดาวน์โหลดใบเสร็จอย่างปลอดภัย',
      signInBtn: 'เข้าสู่ระบบด้วย Google',
      emptyTitle: 'ยังไม่มีคำสั่งซื้อ',
      emptyDesc: 'เมื่อสั่งซื้อเสร็จสิ้น รายละเอียดและใบรับรองการบริจาค 3% จะแสดงที่นี่',
      browse: 'เลือกชมสินค้า',
      downloadPdf: 'ดาวน์โหลด PDF',
      donation: 'กองทุนเสือดาว (3%)',
      total: 'ยอดชำระรวม',
    },
    FR: {
      eyebrow: 'SUIVI CLIENT PRIVÉ',
      title: 'Mes Commandes & Reçus',
      subtitle: 'Suivez l’expédition, vos dons de conservation et téléchargez vos reçus PDF officiels.',
      signInTitle: 'Connectez-vous pour voir vos commandes',
      signInDesc: 'Connectez-vous avec Google pour accéder en toute sécurité à vos commandes et reçus PDF.',
      signInBtn: 'Se connecter avec Google',
      emptyTitle: 'Aucune commande pour le moment',
      emptyDesc: 'Après votre paiement, vos commandes et votre reçu de don de 3 % apparaîtront ici.',
      browse: 'Explorer le Marché',
      downloadPdf: 'Télécharger PDF',
      donation: 'Fonds Léopard (3%)',
      total: 'Total Payé',
    },
  }[lang];

  const statusBadge = (status: OrderRecord['status']) => {
    switch (status) {
      case 'fulfilled':
        return { icon: Truck, cls: 'bg-emerald-50 text-emerald-800 border-emerald-200', label: 'Fulfilled' };
      case 'paid':
        return { icon: CheckCircle2, cls: 'bg-[#FFF8E8] text-[#0F3D2E] border-[#C9A86A]/40', label: 'Paid' };
      case 'cancelled':
        return { icon: XCircle, cls: 'bg-red-50 text-red-700 border-red-200', label: 'Cancelled' };
      default:
        return { icon: Clock, cls: 'bg-amber-50 text-amber-800 border-amber-200', label: 'Pending' };
    }
  };

  return (
    <section aria-labelledby="orders-heading" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="pb-6 border-b border-[#C9A86A]/20">
        <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B7355] uppercase">{copy.eyebrow}</p>
        <h1 id="orders-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#0F3D2E] mt-1">
          {copy.title}
        </h1>
        <p className="text-sm text-[#8B7355] mt-1.5 max-w-2xl">{copy.subtitle}</p>
      </div>

      {!user ? (
        <div className="glass-card rounded-[24px] p-10 text-center mt-8 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center mx-auto">
            <Receipt size={24} />
          </div>
          <h2 className="font-display text-2xl font-medium mt-4">{copy.signInTitle}</h2>
          <p className="text-sm text-[#8B7355] mt-2 leading-6">{copy.signInDesc}</p>
          <button
            type="button"
            onClick={() => signIn().catch(() => toast('Sign-in cancelled'))}
            className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-3 text-sm font-semibold hover:bg-[#1A5C45] transition inline-flex items-center gap-2"
          >
            <LogIn size={16} /> {copy.signInBtn}
          </button>
        </div>
      ) : loading ? (
        <div className="py-16 text-center text-sm text-[#8B7355]">Loading your orders…</div>
      ) : orders.length === 0 ? (
        <div className="glass-card rounded-[24px] p-10 text-center mt-8 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/25 flex items-center justify-center mx-auto">
            <Package size={24} className="text-[#C9A86A]" />
          </div>
          <h2 className="font-display text-2xl font-medium mt-4">{copy.emptyTitle}</h2>
          <p className="text-sm text-[#8B7355] mt-2 leading-6">{copy.emptyDesc}</p>
          <button
            type="button"
            onClick={onBrowseMarketplace}
            className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-3 text-sm font-semibold hover:bg-[#1A5C45] transition inline-flex items-center gap-2"
          >
            <ShoppingBag size={16} /> {copy.browse}
          </button>
        </div>
      ) : (
        <div className="space-y-4 mt-8">
          {orders.map((order) => {
            const st = statusBadge(order.status);
            const StatusIcon = st.icon;
            return (
              <article key={order.id} className="bg-white rounded-[20px] border border-[#C9A86A]/20 p-5 sm:p-6 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/10">
                  <div>
                    <div className="text-xs font-semibold tracking-wider text-[#8B7355] tabular-nums">
                      #{order.id.slice(0, 12)} • {new Date(order.created_at).toLocaleDateString()}
                    </div>
                    <div className="text-sm font-semibold text-[#0F3D2E] mt-0.5">
                      {order.shipping_country} • {order.payment_method === 'promptpay' ? 'PromptPay QR' : 'Shopify Checkout'}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${st.cls}`}>
                      <StatusIcon size={13} /> {st.label}
                    </span>
                    <button
                      type="button"
                      onClick={() => void generateReceiptPDF(order, lang)}
                      className="bg-[#0F3D2E] text-white hover:bg-[#1A5C45] rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 transition"
                    >
                      <Download size={13} /> {copy.downloadPdf}
                    </button>
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  {order.items.map((item, idx) => (
                    <div key={`${order.id}-${idx}`} className="flex items-center justify-between text-sm">
                      <div className="text-[#0F3D2E]">
                        <span className="font-medium">{item.title_en}</span>
                        <span className="text-xs text-[#8B7355] ml-2">× {item.quantity}</span>
                      </div>
                      <span className="font-medium tabular-nums">
                        {formatPrice(item.price_thb * item.quantity, currency)}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-4 pt-3 border-t border-[#C9A86A]/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                    <Leaf size={13} /> {copy.donation}: {formatPrice(order.donation_thb, currency)}
                  </span>
                  <span className="text-sm font-bold text-[#0F3D2E] tabular-nums">
                    {copy.total}: {formatPrice(order.total_thb, currency)}
                  </span>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
