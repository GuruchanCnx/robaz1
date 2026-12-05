import type { Lang } from './i18n';

export interface ConciergeMessage {
  id: string;
  sender: 'concierge' | 'user';
  text: string;
  timestamp: string;
}

export interface ConciergeLocale {
  greeting: string;
  fabLabel: string;
  headerTitle: string;
  headerSubtitle: string;
  placeholder: string;
  send: string;
  reset: string;
  close: string;
  typing: string;
  quickPrompts: string[];
  replies: {
    shipping: string;
    payment: string;
    sizing: string;
    conservation: string;
    wishlist: string;
    fallback: string;
  };
}

export const CONCIERGE_COPY: Partial<Record<Lang, ConciergeLocale>> & { EN: ConciergeLocale } = {
  EN: {
    greeting: 'Welcome to Maison Rosette Concierge. Ask about sizing, international delivery, PromptPay & currency sync, or bespoke atelier pieces.',
    fabLabel: 'Concierge',
    headerTitle: 'Rosette Concierge',
    headerSubtitle: 'Private Atelier Desk • Bangkok & Paris',
    placeholder: 'Ask about sizing, shipping, pieces...',
    send: 'Send message',
    reset: 'Reset conversation',
    close: 'Retract hub',
    typing: 'Concierge is replying…',
    quickPrompts: ['Shipping times?', 'PromptPay & currencies', '3% Leopard Fund'],
    replies: {
      shipping: 'We offer insured global express delivery in 2–4 business days, complimentary on orders over $140 (or 5,000 THB).',
      payment: 'All storefront prices sync directly to your selected currency at Shopify Checkout, and PromptPay QR is available for instant Thai banking payments.',
      sizing: 'Our hand-block printed silk pieces follow true Franco-Thai atelier sizing. We recommend specialist dry cleaning to preserve the natural botanical dyes.',
      conservation: '3% of every order goes directly to the Leopard Preservation Fund, automatically itemized on your PDF receipt and recorded on our Conservation Ledger.',
      wishlist: 'Tap the Heart icon on any product card or detail page to save pieces in your Wishlist—your selections remain saved even if you refresh.',
      fallback: 'Thank you for reaching out. Our Bangkok–Paris client desk can help with private reservations, limited-edition stock checks, or order care—let us know what piece caught your eye.',
    },
  },
  TH: {
    greeting: 'ยินดีต้อนรับสู่บริการผู้ช่วยส่วนตัว Maison Rosette สอบถามเรื่องขนาด การจัดส่งทั่วโลก การชำระเงิน PromptPay หรือชิ้นงานพิเศษได้เลยค่ะ',
    fabLabel: 'คอนเซียร์จ',
    headerTitle: 'ผู้ช่วยส่วนตัว Rosette',
    headerSubtitle: 'ห้องเสื้อส่วนตัว • กรุงเทพฯ และปารีส',
    placeholder: 'พิมพ์ข้อความสอบถาม...',
    send: 'ส่งข้อความ',
    reset: 'เริ่มบทสนทนาใหม่',
    close: 'ย่อแถบเมนู',
    typing: 'คอนเซียร์จกำลังตอบกลับ…',
    quickPrompts: ['ระยะเวลาจัดส่ง?', 'PromptPay และสกุลเงิน', 'กองทุนเสือดาว 3%'],
    replies: {
      shipping: 'เราจัดส่งด่วนแบบมีประกันทั่วโลกภายใน 2–4 วันทำการ และฟรีค่าจัดส่งเมื่อยอดสั่งซื้อครบ 5,000 บาทค่ะ',
      payment: 'ราคาทั้งหมดอัปเดตตามสกุลเงินที่เลือกและชำระผ่าน Shopify Checkout ได้ทันที รวมถึงรองรับ PromptPay QR สำหรับประเทศไทยค่ะ',
      sizing: 'ผ้าไหมพิมพ์ลายของเรามีขนาดตามมาตรฐานฝรั่งเศส-ไทย แนะนำให้ซักแห้งเท่านั้นเพื่อถนอมสีธรรมชาติและเส้นใยค่ะ',
      conservation: '3% ของทุกยอดขายจะถูกส่งต่อให้กองทุนอนุรักษ์เสือดาวป่าและบันทึกในหน้า Impact แบบโปร่งใสพร้อมใบเสร็จ PDF ค่ะ',
      wishlist: 'คุณสามารถกดไอคอนหัวใจบนสินค้าเพื่อเก็บไว้ในหน้ารายการโปรด และย้ายเข้ากระเป๋าได้ทุกเมื่อค่ะ',
      fallback: 'ขอบคุณที่ติดต่อผู้ช่วยส่วนตัวค่ะ เจ้าหน้าที่อะเทลิเยร์ของเราพร้อมช่วยแนะนำสินค้า การสั่งจองชิ้นลิมิเต็ด หรือคำสั่งซื้อของคุณเพิ่มเติมค่ะ',
    },
  },
  FR: {
    greeting: 'Bienvenue chez Maison Rosette Concierge. Demandez conseil sur les tailles, la livraison internationale, PromptPay ou nos pièces d’atelier.',
    fabLabel: 'Conciergerie',
    headerTitle: 'Conciergerie Rosette',
    headerSubtitle: 'Service Client Privé • Bangkok & Paris',
    placeholder: 'Écrivez votre message…',
    send: 'Envoyer',
    reset: 'Réinitialiser la conversation',
    close: 'Réduire le hub',
    typing: 'La conciergerie rédige…',
    quickPrompts: ['Délais de livraison ?', 'PromptPay & devises', 'Fonds Léopard 3%'],
    replies: {
      shipping: 'Nous expédions avec assurance internationale en 2 à 4 jours ouvrés, avec livraison offerte dès 120 €.',
      payment: 'Tous les prix sont synchronisés avec votre devise sélectionnée via Shopify Checkout, avec PromptPay QR disponible pour la Thaïlande.',
      sizing: 'Nos pièces en soie taillent selon les standards franco-thaïs. Un nettoyage à sec délicat est recommandé pour préserver les teintures botaniques.',
      conservation: '3 % de chaque commande sont reversés au Fonds de Préservation du Léopard et enregistrés sur votre reçu PDF et notre registre Impact.',
      wishlist: 'Appuyez sur le cœur sur n’importe quelle pièce pour la conserver dans votre Liste d’Envies et l’ajouter au panier plus tard.',
      fallback: 'Merci pour votre message. Un conseiller Maison Rosette est à votre disposition pour les réservations privées, disponibilités d’atelier ou votre commande.',
    },
  },
  JA: {
    greeting: 'Maison Rosette コンシェルジュへようこそ。サイズ感、国際配送、通貨同期、アトリエ作品についてお気軽にご質問ください。',
    fabLabel: 'コンシェルジュ',
    headerTitle: 'Rosette コンシェルジュ',
    headerSubtitle: 'プライベートデスク • バンコク & パリ',
    placeholder: 'サイズ・配送・商品について質問…',
    send: '送信',
    reset: '会話をリセット',
    close: '閉じる',
    typing: '返信を作成中…',
    quickPrompts: ['配送日数は？', '通貨と決済方法', 'ヒョウ保護基金 3%'],
    replies: {
      shipping: '世界中の配送先に2〜4営業日で保険付きエクスプレス配送をお届けします（5,000 THB以上で送料無料）。',
      payment: '選択した通貨はShopify Checkoutと自動同期されます。タイ国内向けPromptPay QRもご利用いただけます。',
      sizing: 'シルク製品はフランス・タイのアトリエ基準で仕立てられています。植物染料を保つためドライクリーニングをおすすめします。',
      conservation: 'ご注文金額の3%が野生ヒョウ保護基金に寄付され、PDF領収書に明記されます。',
      wishlist: 'ハートアイコンをタップするとウィッシュリストに保存できます。',
      fallback: 'お問い合わせありがとうございます。バンコク・パリのアトリエスタッフが在庫確認やご予約をサポートいたします。',
    },
  },
  ZH: {
    greeting: '欢迎联系 Maison Rosette 私人礼宾。可随时咨询尺码、全球直邮、多币种结算或工坊限量豹纹臻品。',
    fabLabel: '私人礼宾',
    headerTitle: 'Rosette 礼宾服务',
    headerSubtitle: '私人顾问 • 曼谷与巴黎',
    placeholder: '咨询尺码、物流或单品…',
    send: '发送',
    reset: '重置对话',
    close: '收起面板',
    typing: '礼宾顾问正在输入…',
    quickPrompts: ['配送时间？', '多币种与支付', '3% 保护基金'],
    replies: {
      shipping: '我们提供全球投保特快专递，2–4个工作日送达，订单满 5,000 泰铢可享免邮。',
      payment: '所有商品价格均与您选择的结算币种同步，支持 Shopify 国际结账及泰国 PromptPay 二维码支付。',
      sizing: '工坊真丝单品采用法泰联合立体剪裁，建议干洗以保护天然植物染色。',
      conservation: '每笔订单的3%将直接捐赠至野生豹保护基金，并在您的 PDF 收据与环保账本中透明记录。',
      wishlist: '点击任意商品卡片上的红心图标即可永久保存至心愿单。',
      fallback: '感谢您的留言。我们的曼谷与巴黎顾问团队很乐意为您核查库存或安排私人预留。',
    },
  },
  KO: {
    greeting: 'Maison Rosette 컨시어지에 오신 것을 환영합니다. 사이즈, 글로벌 배송, 통화 동기화, 아틀리에 작품에 대해 문의하세요.',
    fabLabel: '컨시어지',
    headerTitle: 'Rosette 컨시어지',
    headerSubtitle: '프라이빗 아틀리에 데스크 • 방콕 & 파리',
    placeholder: '사이즈, 배송, 작품 문의…',
    send: '전송',
    reset: '대화 초기화',
    close: '접기',
    typing: '컨시어지가 답변 작성 중…',
    quickPrompts: ['배송 기간은?', '결제 및 통화', '3% 표범 보호 기금'],
    replies: {
      shipping: '전 세계 2~4영업일 내 보험 적용 특급 배송을 제공하며, 5,000 THB 이상 주문 시 무료 배송됩니다.',
      payment: '선택하신 통화가 Shopify Checkout에 자동 연동되며 태국 PromptPay QR 결제를 지원합니다.',
      sizing: '프랑스-태국 아틀리에 정사이즈로 제작되며 천연 염색 보존을 위해 드라이클리닝을 권장합니다.',
      conservation: '모든 주문의 3%는 야생 표범 보호 기금으로 전달되며 PDF 영수증에 자동 기재됩니다.',
      wishlist: '하트 아이콘을 눌러 위시리스트에 작품을 저장할 수 있습니다.',
      fallback: '문의해 주셔서 감사합니다. 방콕·파리 데스크에서 한정판 재고 확인 및 프라이빗 예약을 도와드립니다.',
    },
  },
  ES: {
    greeting: 'Bienvenido a Maison Rosette Concierge. Consulta sobre tallas, envíos internacionales, divisas sincronizadas o piezas de atelier.',
    fabLabel: 'Concierge',
    headerTitle: 'Rosette Concierge',
    headerSubtitle: 'Atención Privada • Bangkok & París',
    placeholder: 'Pregunta sobre tallas, envíos, piezas…',
    send: 'Enviar',
    reset: 'Reiniciar conversación',
    close: 'Contraer panel',
    typing: 'Concierge está respondiendo…',
    quickPrompts: ['¿Tiempo de envío?', 'Pagos y divisas', 'Fondo Leopardo 3%'],
    replies: {
      shipping: 'Ofrecemos envío exprés internacional asegurado en 2–4 días hábiles, gratuito desde $140.',
      payment: 'Todos los precios se sincronizan con tu divisa en Shopify Checkout y aceptamos PromptPay QR para Tailandia.',
      sizing: 'Nuestras sedas estampadas a mano siguen el tallaje franco-tailandés. Recomendamos limpieza en seco.',
      conservation: 'El 3% de cada pedido financia directamente el Fondo de Preservación del Leopardo y figura en tu recibo PDF.',
      wishlist: 'Toca el corazón en cualquier producto para guardarlo en tu lista de deseos.',
      fallback: 'Gracias por escribirnos. Nuestro equipo en Bangkok y París puede ayudarte con reservas privadas y detalles de tus pedidos.',
    },
  },
  DE: {
    greeting: 'Willkommen beim Maison Rosette Concierge. Fragen Sie nach Größen, weltweitem Versand, Währungssynchronisation oder Atelier-Stücken.',
    fabLabel: 'Concierge',
    headerTitle: 'Rosette Concierge',
    headerSubtitle: 'Privater Atelier-Service • Bangkok & Paris',
    placeholder: 'Nach Größen, Versand, Stücken fragen…',
    send: 'Senden',
    reset: 'Gespräch zurücksetzen',
    close: 'Minimieren',
    typing: 'Concierge antwortet…',
    quickPrompts: ['Lieferzeiten?', 'Währung & Zahlung', '3% Leoparden-Fonds'],
    replies: {
      shipping: 'Versicherter weltweiter Expressversand in 2–4 Werktagen, kostenlos ab 120 € Bestellwert.',
      payment: 'Alle Preise werden live mit Ihrem Shopify-Checkout in Ihrer gewählten Währung synchronisiert.',
      sizing: 'Unsere Seidenstücke entsprechen französisch-thailändischen Ateliermaßen. Wir empfehlen schonende Reinigung.',
      conservation: '3% jeder Bestellung gehen direkt an den Leoparden-Schutzfonds und erscheinen auf Ihrem PDF-Beleg.',
      wishlist: 'Tippen Sie auf das Herz-Symbol, um Stücke in Ihrer Wunschliste zu speichern.',
      fallback: 'Vielen Dank für Ihre Nachricht. Unser Atelier-Team in Bangkok & Paris berät Sie gerne persönlich.',
    },
  },
  IT: {
    greeting: 'Benvenuti in Maison Rosette Concierge. Chiedete informazioni su taglie, spedizioni internazionali, valute o creazioni d’atelier.',
    fabLabel: 'Concierge',
    headerTitle: 'Rosette Concierge',
    headerSubtitle: 'Servizio Clienti Privato • Bangkok & Parigi',
    placeholder: 'Chiedi di taglie, spedizioni, capi…',
    send: 'Invia',
    reset: 'Reimposta chat',
    close: 'Comprimi pannello',
    typing: 'Il Concierge sta scrivendo…',
    quickPrompts: ['Tempi di spedizione?', 'Valute & Pagamenti', 'Fondo Leopardo 3%'],
    replies: {
      shipping: 'Offriamo spedizione espressa assicurata in tutto il mondo in 2–4 giorni lavorativi, gratuita oltre 120 €.',
      payment: 'I prezzi sono sincronizzati con la valuta selezionata tramite Shopify Checkout.',
      sizing: 'Le nostre sete seguono le proporzioni franco-thailandesi d’atelier. Consigliamo lavaggio a secco delicato.',
      conservation: 'Il 3% di ogni ordine sostiene il Fondo di Preservazione del Leopardo, indicato sulla ricevuta PDF.',
      wishlist: 'Tocca il cuore su qualsiasi capo per salvarlo nella tua wishlist.',
      fallback: 'Grazie per averci contattato. Il nostro desk di Bangkok e Parigi è a disposizione per prenotazioni private.',
    },
  },
  PT: {
    greeting: 'Bem-vindo ao Concierge Maison Rosette. Pergunte sobre tamanhos, envio internacional, moedas sincronizadas ou peças de ateliê.',
    fabLabel: 'Concierge',
    headerTitle: 'Rosette Concierge',
    headerSubtitle: 'Atendimento Privado • Bangkok & Paris',
    placeholder: 'Pergunte sobre tamanhos, entregas…',
    send: 'Enviar',
    reset: 'Reiniciar conversa',
    close: 'Recolher painel',
    typing: 'Concierge digitando…',
    quickPrompts: ['Prazo de entrega?', 'Moedas & Pagamento', 'Fundo Leopardo 3%'],
    replies: {
      shipping: 'Entrega expressa internacional segurada em 2 a 4 dias úteis, grátis acima de US$ 140.',
      payment: 'Todos os preços sincronizam com a moeda selecionada no Shopify Checkout.',
      sizing: 'Nossas peças de seda seguem modelagem franco-tailandesa. Recomendamos lavagem a seco.',
      conservation: '3% de cada pedido vai para o Fundo de Preservação do Leopardo e consta no recibo em PDF.',
      wishlist: 'Toque no coração em qualquer criação para salvá-la na sua lista de desejos.',
      fallback: 'Obrigado pelo contato! Nossa equipe em Bangkok e Paris ajuda com reservas privadas e dúvidas.',
    },
  },
  AR: {
    greeting: 'مرحباً بكم في خدمة كونسيرج Maison Rosette. اسألونا عن المقاسات، الشحن الدولي، العملات أو قطع الأتيليه الحصرية.',
    fabLabel: 'الكونسيرج',
    headerTitle: 'كونسيرج روزيت',
    headerSubtitle: 'مكتب العملاء الخاص • بانكوك وباريس',
    placeholder: 'اسأل عن المقاسات أو الشحن…',
    send: 'إرسال',
    reset: 'إعادة المحادثة',
    close: 'طيّ القائمة',
    typing: 'الكونسيرج يكتب الرد…',
    quickPrompts: ['مدة الشحن؟', 'العملات والدفع', 'صندوق النمر 3%'],
    replies: {
      shipping: 'نوفر شحناً دولياً سريعاً ومؤمناً خلال 2 إلى 4 أيام عمل، ومجانياً للطلبات فوق 140 دولاراً.',
      payment: 'تتزامن جميع الأسعار مباشرة مع عملتك المختارة عند الدفع عبر Shopify.',
      sizing: 'تصاميم الحرير تتبع مقاسات الأتيليه الفرنسية التايلاندية، ونوصي بالتنظيف الجاف للحفاظ على الصبغات الطبيعية.',
      conservation: 'يُخصص 3% من كل طلب مباشرة لصندوق الحفاظ على النمر البري ويُدرج في إيصال PDF.',
      wishlist: 'اضغط على أيقونة القلب لحفظ القطع في قائمة الأمنيات.',
      fallback: 'شكراً لتواصلك مع دار روزيت. فريقنا في بانكوك وباريس جاهز لمساعدتك في الحجوزات الخاصة.',
    },
  },
  HI: {
    greeting: 'Maison Rosette कंसीर्ज में आपका स्वागत है। साइज़, अंतर्राष्ट्रीय शिपिंग, मुद्रा सिंक या विशेष एटेलियर पीस के बारे में पूछें।',
    fabLabel: 'कंसीर्ज',
    headerTitle: 'Rosette कंसीर्ज',
    headerSubtitle: 'प्राइवेट एटेलियर डेस्क • बैंकॉक और पेरिस',
    placeholder: 'साइज़, शिपिंग या पीस के बारे में पूछें…',
    send: 'भेजें',
    reset: 'बातचीत रीसेट करें',
    close: 'बंद करें',
    typing: 'कंसीर्ज लिख रहा है…',
    quickPrompts: ['शिपिंग समय?', 'भुगतान और मुद्राएँ', '3% तेंदुआ फंड'],
    replies: {
      shipping: 'हम 2–4 व्यावसायिक दिनों में बीमित अंतर्राष्ट्रीय एक्सप्रेस डिलीवरी देते हैं।',
      payment: 'आपकी चुनी हुई मुद्रा सीधे Shopify Checkout से सिंक होती है।',
      sizing: 'हमारे सिल्क पीस फ्रेंच-थाई एटेलियर साइज़ में बने हैं। ड्राई क्लीनिंग की सलाह दी जाती है।',
      conservation: 'हर ऑर्डर का 3% तेंदुआ संरक्षण कोष में जाता है और आपकी PDF रसीद पर दिखता है।',
      wishlist: 'किसी भी उत्पाद को विशलिस्ट में सहेजने के लिए दिल आइकन दबाएँ।',
      fallback: 'संपर्क करने के लिए धन्यवाद। हमारा बैंकॉक-पेरिस डेस्क आपकी सहायता के लिए तैयार है।',
    },
  },
};

export function getConciergeLocale(lang: Lang): ConciergeLocale {
  return CONCIERGE_COPY[lang] || CONCIERGE_COPY.EN;
}
