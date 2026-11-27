export async function generateReceiptPDF(order: any, lang: string = 'EN') {
  // Dynamic import to avoid SSR issues
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF();
  
  // Colors from logo palette
  const emerald = '#0F3D2E';
  const gold = '#C9A86A';
  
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
  
  doc.setTextColor('#C9A86A');
  doc.setFontSize(8);
  doc.text('RECEIPT', 170, 16);
  doc.setTextColor('#FFF8E7');
  doc.setFontSize(7);
  doc.text(`#${order.id?.slice(0,8) || 'RB-'+Date.now().toString().slice(-6)}`, 170, 22);
  doc.text(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'long', year: 'numeric' }), 170, 28);
  
  // Customer
  doc.setTextColor('#0F3D2E');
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
  doc.text('Shopify Checkout • Secured by Stripe', 120, 54);
  doc.text(`Currency: ${order.currency || 'THB'}`, 120, 59);
  
  // Items header
  doc.setFillColor('#FFF8E7');
  doc.rect(14, 66, 182, 8, 'F');
  doc.setTextColor('#0F3D2E');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('ITEM', 16, 71);
  doc.text('QTY', 130, 71);
  doc.text('PRICE', 150, 71);
  doc.text('TOTAL', 175, 71);
  
  let y = 80;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  const items = order.items || [];
  items.forEach((item: any) => {
    doc.setTextColor('#0F3D2E');
    doc.text((item.title_en || item.name || 'Leopard Item').substring(0, 38), 16, y);
    doc.text(String(item.quantity || 1), 132, y);
    doc.text(`${(item.price_thb || 0).toLocaleString()} THB`, 148, y);
    doc.text(`${((item.price_thb||0)*(item.quantity||1)).toLocaleString()} THB`, 173, y);
    doc.setTextColor('#8B7355');
    doc.setFontSize(6);
    doc.text(item.category || 'Atelier Collection', 16, y+4);
    doc.setFontSize(8);
    y += 10;
  });
  
  // Totals
  y += 4;
  doc.setDrawColor('#C9A86A');
  doc.line(14, y, 196, y);
  y += 8;
  doc.setTextColor('#0F3D2E');
  doc.setFontSize(9);
  doc.text('Subtotal', 130, y);
  doc.text(`${(order.subtotal_thb || order.total_thb || 0).toLocaleString()} THB`, 170, y, { align: 'right' } as any);
  y += 6;
  doc.setTextColor('#115E4B');
  doc.setFont('helvetica', 'bold');
  doc.text('Leopard Fund (3%)', 130, y);
  doc.text(`${Math.round((order.subtotal_thb||0)*0.03).toLocaleString()} THB`, 170, y, { align: 'right' } as any);
  y += 6;
  doc.setFillColor('#0F3D2E');
  doc.rect(128, y-4, 68, 10, 'F');
  doc.setTextColor('#FFF8E7');
  doc.text('TOTAL PAID', 130, y);
  doc.text(`${(order.total_thb || 0).toLocaleString()} THB`, 194, y, { align: 'right' } as any);
  
  // Conservation note
  y += 14;
  doc.setFillColor('#FFF8E7');
  doc.rect(14, y, 182, 18, 'F');
  doc.setDrawColor('#C9A86A');
  doc.rect(14, y, 182, 18, 'S');
  doc.setTextColor('#0F3D2E');
  doc.setFontSize(7);
  doc.setFont('helvetica', 'bold');
  doc.text('CONSERVATION IMPACT  •  3% OF YOUR PURCHASE PROTECTS WILD LEOPARDS', 20, y+6);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Your contribution supports anti-poaching patrols, habitat restoration, and community education in Thailand,', 20, y+11);
  doc.text('Sri Lanka, and South Africa via the Leopard Preservation Fund. Track your impact at rosette.bazaar/impact', 20, y+14);
  
  // Footer
  doc.setTextColor('#8B7355');
  doc.setFontSize(6);
  doc.text('Rosette Bazaar Co., Ltd. • 57 Wireless Road, Bangkok 10330 • hello@rosette.bazaar • +66 2 123 4567', 105, 285, { align: 'center' } as any);
  doc.text('This is an automated receipt from Shopify Checkout. Questions? Contact concierge@rosette.bazaar', 105, 288, { align: 'center' } as any);
  
  doc.save(`Rosette-Bazaar-Receipt-${order.id?.slice(0,6) || Date.now()}.pdf`);
}
