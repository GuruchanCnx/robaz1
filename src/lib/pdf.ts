import { currencies, formatPrice, type CurrencyCode } from './currencies';
import type { Lang } from './i18n';

export interface ReceiptItem {
  title_en?: string;
  name?: string;
  quantity?: number;
  price_thb?: number;
  category?: string;
}

export interface ReceiptOrder {
  id?: string;
  customer_email?: string;
  shipping_country?: string;
  currency?: string;
  payment_method?: 'shopify' | 'promptpay';
  items?: ReceiptItem[];
  subtotal_thb?: number;
  total_thb?: number;
  donation_thb?: number;
}

export async function generateReceiptPDF(order: ReceiptOrder, lang: Lang = 'EN') {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();

  const emerald = '#0F3D2E';
  const gold = '#C9A86A';

  const currCode: CurrencyCode =
    order.currency && order.currency in currencies
      ? (order.currency as CurrencyCode)
      : 'THB';

  const receiptLabels: Partial<Record<Lang, string>> = {
    FR: 'REÇU OFFICIEL',
    ES: 'RECIBO OFICIAL',
    DE: 'OFFIZIELLER BELEG',
    IT: 'RICEVUTA UFFICIALE',
    PT: 'RECIBO OFICIAL',
    TH: 'OFFICIAL RECEIPT (TH)',
  };
  const receiptLabel = receiptLabels[lang] || 'OFFICIAL RECEIPT';

  // Header
  doc.setFillColor(emerald);
  doc.rect(0, 0, 210, 38, 'F');

  doc.setTextColor('#FFF8E7');
  doc.setFontSize(18);
  doc.setFont('helvetica', 'bold');
  doc.text('ROSETTE BAZAAR', 14, 16);
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text('MAISON • BANGKOK — PARIS • SINCE 2019', 14, 22);
  doc.setFontSize(7);
  doc.text('LUXURY LEOPARD ATELIER  •  3% TO LEOPARD PRESERVATION FUND', 14, 28);

  doc.setTextColor(gold);
  doc.setFontSize(8);
  doc.text(receiptLabel, 196, 16, { align: 'right' });
  doc.setTextColor('#FFF8E7');
  doc.setFontSize(7);
  doc.text(`#${order.id?.slice(0, 12) || 'RB-' + Date.now().toString().slice(-6)}`, 196, 22, { align: 'right' });
  doc.text(
    new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }),
    196,
    28,
    { align: 'right' }
  );

  // Customer
  doc.setTextColor(emerald);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('BILLED TO', 14, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text(order.customer_email || 'guest@rosette.bazaar', 14, 54);
  doc.text(order.shipping_country || 'Thailand', 14, 59);

  doc.setFont('helvetica', 'bold');
  doc.text('PAYMENT', 120, 48);
  doc.setFont('helvetica', 'normal');
  doc.text(
    order.payment_method === 'promptpay' ? 'Thai PromptPay QR • Verified' : 'Shopify Checkout • Secured by Stripe',
    120,
    54
  );
  doc.text(`Currency: ${currCode} (${currencies[currCode].name})`, 120, 59);

  // Items header
  doc.setFillColor('#FFF8E7');
  doc.rect(14, 66, 182, 8, 'F');
  doc.setDrawColor(gold);
  doc.line(14, 74, 196, 74);
  doc.setTextColor(emerald);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('ITEM', 16, 71);
  doc.text('QTY', 128, 71);
  doc.text('PRICE', 148, 71);
  doc.text('TOTAL', 194, 71, { align: 'right' });

  let y = 81;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const items = order.items || [];
  items.forEach((item) => {
    const qty = item.quantity || 1;
    const unitThb = item.price_thb || 0;
    doc.setTextColor(emerald);
    doc.text((item.title_en || item.name || 'Leopard Item').substring(0, 38), 16, y);
    doc.text(String(qty), 130, y);
    doc.text(formatPrice(unitThb, currCode), 148, y);
    doc.text(formatPrice(unitThb * qty, currCode), 194, y, { align: 'right' });
    doc.setTextColor('#8B7355');
    doc.setFontSize(6);
    doc.text(item.category || 'Atelier Collection', 16, y + 4);
    doc.setFontSize(8);
    y += 10;
  });

  // Totals
  const subtotalThb = order.subtotal_thb ?? order.total_thb ?? 0;
  const totalThb = order.total_thb ?? subtotalThb;
  const donationThb = order.donation_thb ?? Math.round(subtotalThb * 0.03);

  y += 4;
  doc.setDrawColor(gold);
  doc.line(14, y, 196, y);
  y += 8;
  doc.setTextColor(emerald);
  doc.setFontSize(9);
  doc.text('Subtotal', 128, y);
  doc.text(`${formatPrice(subtotalThb, currCode)}`, 194, y, { align: 'right' });
  y += 6;
  doc.setTextColor('#115E4B');
  doc.setFont('helvetica', 'bold');
  doc.text('Leopard Fund (3%)', 128, y);
  doc.text(`${formatPrice(donationThb, currCode)}`, 194, y, { align: 'right' });
  y += 7;
  doc.setFillColor(emerald);
  doc.rect(126, y - 4.5, 70, 10, 'F');
  doc.setTextColor('#FFF8E7');
  doc.text('TOTAL PAID', 129, y + 1.5);
  doc.text(`${formatPrice(totalThb, currCode)}`, 194, y + 1.5, { align: 'right' });

  // Conservation note
  y += 14;
  doc.setFillColor('#FFF8E7');
  doc.rect(14, y, 182, 18, 'F');
  doc.setDrawColor(gold);
  doc.rect(14, y, 182, 18, 'S');
  doc.setTextColor(emerald);
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('CONSERVATION IMPACT  •  3% OF YOUR PURCHASE PROTECTS WILD LEOPARDS', 20, y + 6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Your contribution supports anti-poaching patrols, habitat restoration, and community education in Thailand,', 20, y + 11);
  doc.text('Sri Lanka, and South Africa via the Leopard Preservation Fund. Track impact live on Rosette Bazaar.', 20, y + 14.5);

  // Footer
  doc.setTextColor('#8B7355');
  doc.setFontSize(6);
  doc.text('Rosette Bazaar Co., Ltd. • 57 Wireless Road, Bangkok 10330 • hello@rosette.bazaar • +66 2 123 4567', 105, 285, { align: 'center' });
  doc.text('Automated receipt from Rosette Bazaar Checkout. Questions? Contact concierge@rosette.bazaar', 105, 288, { align: 'center' });

  doc.save(`Rosette-Bazaar-Receipt-${order.id?.slice(0, 8) || Date.now()}.pdf`);
}
