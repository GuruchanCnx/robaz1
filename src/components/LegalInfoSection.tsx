import { HelpCircle, RotateCcw, Ruler, ShieldCheck, Truck } from 'lucide-react';
import type { Lang } from '../lib/i18n';

export type LegalTab = 'privacy' | 'terms' | 'shipping' | 'sizing' | 'faq';

interface LegalInfoSectionProps {
  activeTab: LegalTab;
  onTabChange: (tab: LegalTab) => void;
  lang: Lang;
  onOpenConcierge: () => void;
}

export default function LegalInfoSection({
  activeTab,
  onTabChange,
  lang,
  onOpenConcierge,
}: LegalInfoSectionProps) {
  const localizedTabs: Partial<Record<Lang, Record<LegalTab, string>>> = {
    TH: { shipping: 'การจัดส่งและคืนสินค้า', sizing: 'ตารางขนาด', faq: 'FAQ', privacy: 'นโยบายความเป็นส่วนตัว', terms: 'ข้อกำหนดการใช้งาน' },
    FR: { shipping: 'Livraison & Retours', sizing: 'Guide des Tailles', faq: 'FAQ', privacy: 'Confidentialité', terms: 'Conditions Générales' },
    JA: { shipping: '配送・返品', sizing: 'サイズガイド', faq: 'FAQ', privacy: 'プライバシー', terms: '利用規約' },
    ZH: { shipping: '配送与退换', sizing: '尺码指南', faq: '常见问题', privacy: '隐私政策', terms: '服务条款' },
    KO: { shipping: '배송 및 반품', sizing: '사이즈 가이드', faq: 'FAQ', privacy: '개인정보처리방침', terms: '이용약관' },
    ES: { shipping: 'Envíos y Devoluciones', sizing: 'Guía de Tallas', faq: 'FAQ', privacy: 'Privacidad', terms: 'Términos' },
    DE: { shipping: 'Versand & Rückgabe', sizing: 'Größentabelle', faq: 'FAQ', privacy: 'Datenschutz', terms: 'AGB' },
    IT: { shipping: 'Spedizioni & Resi', sizing: 'Guida alle Taglie', faq: 'FAQ', privacy: 'Privacy', terms: 'Termini' },
    PT: { shipping: 'Envios e Devoluções', sizing: 'Guia de Tamanhos', faq: 'FAQ', privacy: 'Privacidade', terms: 'Termos' },
    AR: { shipping: 'الشحن والإرجاع', sizing: 'دليل المقاسات', faq: 'الأسئلة الشائعة', privacy: 'الخصوصية', terms: 'الشروط' },
    HI: { shipping: 'शिपिंग और रिटर्न', sizing: 'साइज़ गाइड', faq: 'FAQ', privacy: 'गोपनीयता', terms: 'नियम व शर्तें' },
  };
  const labels = localizedTabs[lang] || {
    shipping: 'Shipping & Returns',
    sizing: 'Size Guide',
    faq: 'FAQ',
    privacy: 'Privacy Policy',
    terms: 'Terms of Service',
  };
  const tabs: { id: LegalTab; label: string }[] = [
    { id: 'shipping', label: labels.shipping },
    { id: 'sizing', label: labels.sizing },
    { id: 'faq', label: labels.faq },
    { id: 'privacy', label: labels.privacy },
    { id: 'terms', label: labels.terms },
  ];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap gap-2 bg-white border border-[#C9A86A]/20 rounded-2xl p-1.5 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              activeTab === tab.id ? 'bg-[#0F3D2E] text-white shadow-sm' : 'text-[#8B7355] hover:text-[#0F3D2E]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-[24px] p-6 sm:p-8 mt-6 text-[#0F3D2E]">
        {activeTab === 'shipping' && (
          <div className="space-y-5">
            <h1 className="font-display text-3xl font-medium">Shipping & Returns</h1>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-white rounded-2xl p-4 border border-[#C9A86A]/15">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Truck size={16} className="text-[#C9A86A]" /> Global Express Courier
                </div>
                <p className="text-xs text-[#8B7355] mt-2 leading-5">
                  Complimentary insured shipping worldwide on orders over 5,000 THB (~$140 / €120). Express delivery arrives in 2–4 business days with signature confirmation.
                </p>
              </div>
              <div className="bg-white rounded-2xl p-4 border border-[#C9A86A]/15">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <RotateCcw size={16} className="text-[#C9A86A]" /> 30-Day Atelier Returns
                </div>
                <p className="text-xs text-[#8B7355] mt-2 leading-5">
                  Unworn pieces with original botanical-dyed atelier tags and dust bags may be returned or exchanged free of charge within 30 days of delivery.
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sizing' && (
          <div className="space-y-5">
            <h1 className="font-display text-3xl font-medium flex items-center gap-2.5">
              <Ruler size={22} className="text-[#C9A86A]" /> Atelier Size Guide
            </h1>
            <p className="text-sm text-[#8B7355]">
              All garments are tailored in Franco-Thai proportions. Measurements below reflect body dimensions in centimeters.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#C9A86A]/25 text-[#8B7355] uppercase tracking-wider">
                    <th className="py-2.5 pr-4">Rosette Size</th>
                    <th className="py-2.5 pr-4">FR / EU</th>
                    <th className="py-2.5 pr-4">US</th>
                    <th className="py-2.5 pr-4">Bust (cm)</th>
                    <th className="py-2.5">Waist (cm)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A86A]/10 tabular-nums">
                  {[
                    ['XS', '34', '2', '80–84', '62–66'],
                    ['S', '36', '4', '84–88', '66–70'],
                    ['M', '38', '6', '88–92', '70–74'],
                    ['L', '40', '8', '92–97', '74–79'],
                    ['XL', '42', '10', '97–102', '79–84'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2.5 pr-4 font-semibold">{row[0]}</td>
                      <td className="py-2.5 pr-4">{row[1]}</td>
                      <td className="py-2.5 pr-4">{row[2]}</td>
                      <td className="py-2.5 pr-4">{row[3]}</td>
                      <td className="py-2.5">{row[4]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {activeTab === 'faq' && (
          <div className="space-y-4">
            <h1 className="font-display text-3xl font-medium flex items-center gap-2.5">
              <HelpCircle size={22} className="text-[#C9A86A]" /> Frequently Asked Questions
            </h1>
            {[
              {
                q: 'How is the 3% Leopard Preservation contribution handled?',
                a: 'Every completed order atomically logs a 3% contribution in our Conservation Ledger and itemizes the exact amount on your official PDF receipt.',
              },
              {
                q: 'Which payment methods are supported?',
                a: 'International cards via Shopify Checkout (synced in 10 currencies) and instant Thai PromptPay QR payments.',
              },
              {
                q: 'How do I care for botanical-dyed mulberry silk?',
                a: 'Specialist eco dry cleaning only. Store away from direct sunlight in your complimentary breathable cotton garment bag.',
              },
            ].map((item) => (
              <div key={item.q} className="bg-white rounded-2xl p-4 border border-[#C9A86A]/15">
                <h2 className="font-semibold text-sm text-[#0F3D2E]">{item.q}</h2>
                <p className="text-xs text-[#8B7355] mt-1.5 leading-5">{item.a}</p>
              </div>
            ))}
            <button
              type="button"
              onClick={onOpenConcierge}
              className="bg-[#0F3D2E] text-white rounded-full px-5 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition"
            >
              Ask Rosette Concierge →
            </button>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div>
            <h1 className="font-display text-3xl font-medium flex items-center gap-2">
              <ShieldCheck size={22} className="text-[#C9A86A]" /> Privacy Policy
            </h1>
            <p className="text-xs text-[#8B7355] mt-1">Last updated: 3 December 2026</p>
            <p className="text-sm leading-6 mt-4 text-[#0F3D2E]/85">
              Rosette Bazaar respects your privacy. We collect only the details needed to fulfill your order, process payments, and record your 3% conservation contribution. Orders containing your email and shipping country are strictly restricted to your authenticated account and authorized store administrators.
            </p>
            <h2 className="font-semibold text-sm mt-6">Data Stored</h2>
            <ul className="text-sm leading-6 list-disc pl-5 text-[#0F3D2E]/80 mt-2">
              <li>Authenticated Google account profile and shipping country for order records</li>
              <li>Local browser preferences for selected currency, wishlist items, and concierge chat notes</li>
              <li>Non-personal impact ledger entries (country, category, contribution amount)</li>
            </ul>
          </div>
        )}

        {activeTab === 'terms' && (
          <div>
            <h1 className="font-display text-3xl font-medium">Terms of Service</h1>
            <p className="text-xs text-[#8B7355] mt-1">Last updated: 3 December 2026</p>
            <p className="text-sm leading-6 mt-4 text-[#0F3D2E]/85">
              By placing an order through Rosette Bazaar, you agree to these marketplace terms. All pieces are crafted in small batches from verified partner ateliers. Prices convert live into your chosen currency and include the 3% Leopard Preservation Fund contribution.
            </p>
            <h2 className="font-semibold text-sm mt-6">Payments & Fulfillment</h2>
            <p className="text-sm leading-6 text-[#0F3D2E]/80 mt-1">
              Checkout supports international Shopify card settlement and Thai PromptPay QR. Orders can be inspected anytime in the My Orders view alongside downloadable PDF receipts.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
