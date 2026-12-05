import { HelpCircle, RotateCcw, Ruler, ShieldCheck, Truck } from 'lucide-react';
import type { Lang } from '../lib/i18n';
import { getLegalCopy } from '../lib/legalLocale';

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
  const copy = getLegalCopy(lang);
  const tabs: { id: LegalTab; label: string }[] = [
    { id: 'shipping', label: copy.tabs.shipping },
    { id: 'sizing', label: copy.tabs.sizing },
    { id: 'faq', label: copy.tabs.faq },
    { id: 'privacy', label: copy.tabs.privacy },
    { id: 'terms', label: copy.tabs.terms },
  ];

  return (
    <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-wrap gap-2 bg-white dark:bg-[#0D281E] border border-[#C9A86A]/20 rounded-2xl p-1.5 w-fit max-w-full">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition whitespace-nowrap ${
              activeTab === tab.id
                ? 'bg-[#0F3D2E] text-white shadow-sm'
                : 'text-[#8B7355] dark:text-[#D4B98A] hover:text-[#0F3D2E] dark:hover:text-[#FFF8E7]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="glass-card rounded-[24px] p-6 sm:p-8 mt-6 text-[#0F3D2E] dark:text-[#FFF8E7]">
        {activeTab === 'shipping' && (
          <div className="space-y-5">
            <h1 className="font-display text-3xl font-medium">{copy.shippingTitle}</h1>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="bg-white dark:bg-[#103024] rounded-2xl p-4 border border-[#C9A86A]/15">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <Truck size={16} className="text-[#C9A86A]" /> {copy.courierTitle}
                </div>
                <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-2 leading-5">
                  {copy.courierDesc}
                </p>
              </div>
              <div className="bg-white dark:bg-[#103024] rounded-2xl p-4 border border-[#C9A86A]/15">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <RotateCcw size={16} className="text-[#C9A86A]" /> {copy.returnsTitle}
                </div>
                <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-2 leading-5">
                  {copy.returnsDesc}
                </p>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'sizing' && (
          <div className="space-y-5">
            <h1 className="font-display text-3xl font-medium flex items-center gap-2.5">
              <Ruler size={22} className="text-[#C9A86A]" /> {copy.sizeTitle}
            </h1>
            <p className="text-sm text-[#8B7355] dark:text-[#D4B98A]">
              {copy.sizeIntro}
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-start text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#C9A86A]/25 text-[#8B7355] dark:text-[#D4B98A] uppercase tracking-wider">
                    {copy.sizeHeaders.map((header) => (
                      <th key={header} className="py-2.5 pe-4 text-start whitespace-nowrap">
                        {header}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#C9A86A]/15 tabular-nums">
                  {[
                    ['XS', '34', '2', '80–84', '62–66'],
                    ['S', '36', '4', '84–88', '66–70'],
                    ['M', '38', '6', '88–92', '70–74'],
                    ['L', '40', '8', '92–97', '74–79'],
                    ['XL', '42', '10', '97–102', '79–84'],
                  ].map((row) => (
                    <tr key={row[0]}>
                      <td className="py-2.5 pe-4 font-semibold">{row[0]}</td>
                      <td className="py-2.5 pe-4">{row[1]}</td>
                      <td className="py-2.5 pe-4">{row[2]}</td>
                      <td className="py-2.5 pe-4">{row[3]}</td>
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
              <HelpCircle size={22} className="text-[#C9A86A]" /> {copy.faqTitle}
            </h1>
            {copy.faqs.map((item) => (
              <div key={item.q} className="bg-white dark:bg-[#103024] rounded-2xl p-4 border border-[#C9A86A]/15">
                <h2 className="font-semibold text-sm text-[#0F3D2E] dark:text-[#FFF8E7]">{item.q}</h2>
                <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1.5 leading-5">{item.a}</p>
              </div>
            ))}
            <button
              type="button"
              onClick={onOpenConcierge}
              className="bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full px-5 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition"
            >
              {copy.askConciergeBtn}
            </button>
          </div>
        )}

        {activeTab === 'privacy' && (
          <div>
            <h1 className="font-display text-3xl font-medium flex items-center gap-2">
              <ShieldCheck size={22} className="text-[#C9A86A]" /> {copy.privacyTitle}
            </h1>
            <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1">{copy.lastUpdated}</p>
            <p className="text-sm leading-6 mt-4 text-[#0F3D2E]/85 dark:text-[#FFF8E7]/85">
              {copy.privacyIntro}
            </p>
            <h2 className="font-semibold text-sm mt-6">{copy.dataStoredTitle}</h2>
            <ul className="text-sm leading-6 list-disc ps-5 text-[#0F3D2E]/80 dark:text-[#FFF8E7]/80 mt-2">
              {copy.privacyBullets.map((bullet) => (
                <li key={bullet}>{bullet}</li>
              ))}
            </ul>
          </div>
        )}

        {activeTab === 'terms' && (
          <div>
            <h1 className="font-display text-3xl font-medium">{copy.termsTitle}</h1>
            <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1">{copy.lastUpdated}</p>
            <p className="text-sm leading-6 mt-4 text-[#0F3D2E]/85 dark:text-[#FFF8E7]/85">
              {copy.termsIntro}
            </p>
            <h2 className="font-semibold text-sm mt-6">{copy.paymentsFulfillmentTitle}</h2>
            <p className="text-sm leading-6 text-[#0F3D2E]/80 dark:text-[#FFF8E7]/80 mt-1">
              {copy.paymentsFulfillmentDesc}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
