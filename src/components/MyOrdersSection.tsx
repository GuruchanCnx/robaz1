import { useCallback, useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Leaf,
  LogIn,
  MapPin,
  Package,
  PackageCheck,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../lib/currencies';
import { fetchOrdersFromFirestore, type OrderRecord } from '../lib/firestoreService';
import type { Lang } from '../lib/i18n';
import { generateReceiptPDF } from '../lib/pdf';
import { useFirebase } from './FirebaseProvider';

export type TrackingStage = 'Processing' | 'In Transit' | 'Delivered' | 'Cancelled';
export type OrderStatusFilter = 'ALL' | TrackingStage;

export interface TrackingStep {
  stage: 'Processing' | 'In Transit' | 'Delivered';
  completed: boolean;
  active: boolean;
  detail: string;
}

export interface OrderTrackingInfo {
  orderId: string;
  trackingNumber: string;
  carrier: string;
  currentStage: TrackingStage;
  location: string;
  estimatedDelivery: string;
  lastUpdated: string;
  steps: TrackingStep[];
}

interface MyOrdersSectionProps {
  lang: Lang;
  currency: CurrencyCode;
  onBrowseMarketplace: () => void;
  toast: (msg: string) => void;
}

function deriveFallbackStage(order: OrderRecord): TrackingStage {
  if (order.status === 'cancelled') return 'Cancelled';
  if (order.status === 'fulfilled') return 'Delivered';
  return 'Processing';
}

export default function MyOrdersSection({
  lang,
  currency,
  onBrowseMarketplace,
  toast,
}: MyOrdersSectionProps) {
  const { user, authReady, signIn } = useFirebase();
  const prefersReducedMotion = useReducedMotion();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [trackingMap, setTrackingMap] = useState<Record<string, OrderTrackingInfo>>({});
  const [loading, setLoading] = useState(false);
  const [refreshingTracking, setRefreshingTracking] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const fetchTrackingStatuses = useCallback(
    async (orderList: OrderRecord[]): Promise<Record<string, OrderTrackingInfo>> => {
      if (!user || orderList.length === 0) return {};
      const idToken = await user.getIdToken();
      const res = await fetch('/api/tracking', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify({
          orders: orderList.map((o) => ({
            id: o.id,
            status: o.status,
            shipping_country: o.shipping_country,
            created_at: o.created_at,
          })),
        }),
      });
      if (!res.ok) {
        throw new Error('Failed to load tracking');
      }
      const data = (await res.json()) as {
        trackingByOrderId?: Record<string, OrderTrackingInfo>;
      };
      return data.trackingByOrderId || {};
    },
    [user]
  );

  useEffect(() => {
    if (!authReady || !user) return;
    let active = true;
    const load = async () => {
      setLoading(true);
      try {
        const list = await fetchOrdersFromFirestore(user.uid, false);
        if (!active) return;
        setOrders(list);
        if (list.length > 0) {
          try {
            const nextTracking = await fetchTrackingStatuses(list);
            if (active) setTrackingMap(nextTracking);
          } catch {
            // Non-fatal: order cards still render without live telemetry
          }
        }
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
  }, [authReady, user, toast, fetchTrackingStatuses]);

  // Poll real-time tracking every 15 seconds while the user has active shipments
  useEffect(() => {
    if (!user || orders.length === 0) return;
    const hasInFlight = orders.some((o) => {
      const stage = trackingMap[o.id]?.currentStage;
      return o.status !== 'cancelled' && stage !== 'Delivered';
    });
    if (!hasInFlight) return;

    let active = true;
    const timer = window.setInterval(() => {
      void fetchTrackingStatuses(orders)
        .then((nextTracking) => {
          if (active) setTrackingMap(nextTracking);
        })
        .catch(() => {
          // Ignore transient polling hiccup
        });
    }, 15000);

    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [user, orders, trackingMap, fetchTrackingStatuses]);

  const handleManualTrackingRefresh = async () => {
    if (!user || orders.length === 0 || refreshingTracking) return;
    setRefreshingTracking(true);
    try {
      const nextTracking = await fetchTrackingStatuses(orders);
      setTrackingMap(nextTracking);
      const refreshMsg: Partial<Record<Lang, string>> = {
        TH: 'อัปเดตสถานะการจัดส่งล่าสุดแล้ว',
        FR: 'Statut de livraison actualisé',
        JA: '配送状況を更新しました',
        ZH: '物流状态已更新',
        KO: '배송 상태가 업데이트되었습니다',
        ES: 'Estado del envío actualizado',
        DE: 'Sendungsstatus aktualisiert',
        IT: 'Stato spedizione aggiornato',
        PT: 'Status de envio atualizado',
        AR: 'تم تحديث حالة الشحن',
        HI: 'शिपिंग स्थिति ताज़ा की गई',
      };
      toast(refreshMsg[lang] || 'Shipping status refreshed');
    } catch {
      toast('Could not refresh tracking status right now');
    } finally {
      setRefreshingTracking(false);
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return orders.filter((order) => {
      const tracking = trackingMap[order.id];
      const stage: TrackingStage = tracking?.currentStage ?? deriveFallbackStage(order);

      if (statusFilter !== 'ALL' && stage !== statusFilter) {
        return false;
      }

      if (!q) return true;

      const haystack = [
        order.id,
        order.shipping_country,
        order.status,
        stage,
        tracking?.trackingNumber || '',
        tracking?.carrier || '',
        ...order.items.map((item) => item.title_en),
      ]
        .join(' ')
        .toLowerCase();

      return haystack.includes(q);
    });
  }, [orders, trackingMap, statusFilter, searchQuery]);

  interface OrdersCopy {
    eyebrow: string;
    title: string;
    subtitle: string;
    signInTitle: string;
    signInDesc: string;
    signInBtn: string;
    emptyTitle: string;
    emptyDesc: string;
    browse: string;
    downloadPdf: string;
    donation: string;
    total: string;
    refresh: string;
    shippingProgress: string;
    etaLabel: string;
    searchPlaceholder: string;
    filterLabel: string;
    allStatuses: string;
    showingCount: (shown: number, total: number) => string;
    noMatchTitle: string;
    noMatchDesc: string;
    resetFilters: string;
    stageLabels: {
      Processing: string;
      'In Transit': string;
      Delivered: string;
      Cancelled: string;
    };
  }

  const ordersCopyMap: Partial<Record<Lang, OrdersCopy>> & { EN: OrdersCopy } = {
    EN: {
      eyebrow: 'PRIVATE CLIENT LEDGER',
      title: 'My Orders & Receipts',
      subtitle: 'Track live shipping progress, conservation donations, and download official PDF receipts.',
      signInTitle: 'Sign in to view your orders',
      signInDesc: 'Use Google Sign-In to securely access your Rosette Bazaar order history and live shipment tracking.',
      signInBtn: 'Sign in with Google',
      emptyTitle: 'No orders yet',
      emptyDesc: 'Once you complete checkout, your order details and 3% Leopard Fund impact receipt will appear here.',
      browse: 'Explore Marketplace',
      downloadPdf: 'Download PDF',
      donation: 'Leopard Fund (3%)',
      total: 'Total Paid',
      refresh: 'Refresh Tracking',
      shippingProgress: 'Live Shipment Progress',
      etaLabel: 'Estimated Arrival',
      searchPlaceholder: 'Search order ID, product, country, or tracking #…',
      filterLabel: 'Status',
      allStatuses: 'All Statuses',
      showingCount: (shown: number, total: number) => `Showing ${shown} of ${total} orders`,
      noMatchTitle: 'No orders match your filter',
      noMatchDesc: 'Try adjusting the shipping status filter or clearing your search term.',
      resetFilters: 'Reset Filters',
      stageLabels: {
        Processing: 'Processing',
        'In Transit': 'In Transit',
        Delivered: 'Delivered',
        Cancelled: 'Cancelled',
      },
    },
    TH: {
      eyebrow: 'ประวัติการสั่งซื้อส่วนตัว',
      title: 'คำสั่งซื้อและใบเสร็จของฉัน',
      subtitle: 'ติดตามสถานะการจัดส่งแบบเรียลไทม์ ยอดบริจาคเพื่อการอนุรักษ์ และดาวน์โหลดใบเสร็จ PDF',
      signInTitle: 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อของคุณ',
      signInDesc: 'เข้าสู่ระบบด้วย Google เพื่อดูประวัติการสั่งซื้อและสถานะการจัดส่งแบบเรียลไทม์อย่างปลอดภัย',
      signInBtn: 'เข้าสู่ระบบด้วย Google',
      emptyTitle: 'ยังไม่มีคำสั่งซื้อ',
      emptyDesc: 'เมื่อสั่งซื้อเสร็จสิ้น รายละเอียดและใบรับรองการบริจาค 3% จะแสดงที่นี่',
      browse: 'เลือกชมสินค้า',
      downloadPdf: 'ดาวน์โหลด PDF',
      donation: 'กองทุนเสือดาว (3%)',
      total: 'ยอดชำระรวม',
      refresh: 'อัปเดตสถานะจัดส่ง',
      shippingProgress: 'ความคืบหน้าการจัดส่ง',
      etaLabel: 'กำหนดถึงโดยประมาณ',
      searchPlaceholder: 'ค้นหารหัสคำสั่งซื้อ สินค้า ประเทศ หรือเลขพัสดุ…',
      filterLabel: 'สถานะ',
      allStatuses: 'ทุกสถานะ',
      showingCount: (shown: number, total: number) => `แสดง ${shown} จาก ${total} คำสั่งซื้อ`,
      noMatchTitle: 'ไม่พบคำสั่งซื้อที่ตรงกับตัวกรอง',
      noMatchDesc: 'ลองเปลี่ยนตัวกรองสถานะหรือล้างคำค้นหา',
      resetFilters: 'ล้างตัวกรอง',
      stageLabels: {
        Processing: 'กำลังเตรียมจัดส่ง',
        'In Transit': 'อยู่ระหว่างขนส่ง',
        Delivered: 'จัดส่งสำเร็จ',
        Cancelled: 'ยกเลิกแล้ว',
      },
    },
    FR: {
      eyebrow: 'SUIVI CLIENT PRIVÉ',
      title: 'Mes Commandes & Reçus',
      subtitle: 'Suivez l’expédition en temps réel, vos dons de conservation et téléchargez vos reçus PDF officiels.',
      signInTitle: 'Connectez-vous pour voir vos commandes',
      signInDesc: 'Connectez-vous avec Google pour accéder en toute sécurité à vos commandes et au suivi d’expédition.',
      signInBtn: 'Se connecter avec Google',
      emptyTitle: 'Aucune commande pour le moment',
      emptyDesc: 'Après votre paiement, vos commandes et votre reçu de don de 3 % apparaîtront ici.',
      browse: 'Explorer le Marché',
      downloadPdf: 'Télécharger PDF',
      donation: 'Fonds Léopard (3%)',
      total: 'Total Payé',
      refresh: 'Actualiser le suivi',
      shippingProgress: 'Suivi de livraison en direct',
      etaLabel: 'Arrivée estimée',
      searchPlaceholder: 'Rechercher par commande, article, pays ou suivi…',
      filterLabel: 'Statut',
      allStatuses: 'Tous les statuts',
      showingCount: (shown: number, total: number) => `${shown} sur ${total} commandes`,
      noMatchTitle: 'Aucune commande correspondante',
      noMatchDesc: 'Modifiez le filtre de statut ou réinitialisez la recherche.',
      resetFilters: 'Réinitialiser',
      stageLabels: {
        Processing: 'En préparation',
        'In Transit': 'En transit',
        Delivered: 'Livré',
        Cancelled: 'Annulé',
      },
    },
    JA: {
      eyebrow: 'プライベート注文履歴',
      title: '注文履歴と領収書',
      subtitle: 'リアルタイム配送状況・ヒョウ保護寄付金の確認および公式PDF領収書のダウンロード。',
      signInTitle: 'サインインして注文を表示',
      signInDesc: 'Googleサインインで注文履歴と配送状況を安全にご確認いただけます。',
      signInBtn: 'Googleでサインイン',
      emptyTitle: '注文はまだありません',
      emptyDesc: 'お会計完了後、注文詳細と3%の保護基金証明書がここに表示されます。',
      browse: 'マーケットプレイスを見る',
      downloadPdf: 'PDFダウンロード',
      donation: 'ヒョウ保護基金 (3%)',
      total: '合計支払額',
      refresh: '配送状況を更新',
      shippingProgress: 'リアルタイム配送状況',
      etaLabel: '到着予定',
      searchPlaceholder: '注文ID・商品名・国・追跡番号で検索…',
      filterLabel: 'ステータス',
      allStatuses: 'すべて',
      showingCount: (shown: number, total: number) => `${total}件中 ${shown}件を表示`,
      noMatchTitle: '一致する注文がありません',
      noMatchDesc: 'フィルターまたは検索キーワードを変更してください。',
      resetFilters: 'リセット',
      stageLabels: {
        Processing: '準備中',
        'In Transit': '輸送中',
        Delivered: '配達完了',
        Cancelled: 'キャンセル',
      },
    },
    ZH: {
      eyebrow: '私人订单记录',
      title: '我的订单与收据',
      subtitle: '实时追踪国际物流进度、生态保护捐赠明细，并下载官方 PDF 收据。',
      signInTitle: '登录查看您的订单',
      signInDesc: '使用 Google 账号安全访问您的 Rosette Bazaar 订单历史和实时追踪信息。',
      signInBtn: '使用 Google 登录',
      emptyTitle: '暂无订单',
      emptyDesc: '完成结账后，您的订单详情与 3% 野生豹保护基金收据将显示在此处。',
      browse: '探索单品',
      downloadPdf: '下载 PDF',
      donation: '野生豹保护基金 (3%)',
      total: '实付总额',
      refresh: '刷新物流',
      shippingProgress: '实时物流进度',
      etaLabel: '预计送达',
      searchPlaceholder: '搜索订单号、商品、国家或运单号…',
      filterLabel: '状态',
      allStatuses: '全部状态',
      showingCount: (shown: number, total: number) => `显示 ${shown} / ${total} 笔订单`,
      noMatchTitle: '未找到匹配的订单',
      noMatchDesc: '请调整状态筛选或清空搜索关键词。',
      resetFilters: '重置筛选',
      stageLabels: {
        Processing: '备货中',
        'In Transit': '运输中',
        Delivered: '已送达',
        Cancelled: '已取消',
      },
    },
    KO: {
      eyebrow: '프라이빗 주문 내역',
      title: '주문 내역 및 영수증',
      subtitle: '실시간 배송 추적, 표범 보호 기부금 확인 및 공식 PDF 영수증 다운로드.',
      signInTitle: '로그인하여 주문 확인',
      signInDesc: 'Google 로그인으로 주문 내역과 실시간 배송 추적을 안전하게 확인하세요.',
      signInBtn: 'Google로 로그인',
      emptyTitle: '주문 내역이 없습니다',
      emptyDesc: '결제를 완료하면 주문 내역과 3% 기금 영수증이 표시됩니다.',
      browse: '마켓플레이스 둘러보기',
      downloadPdf: 'PDF 다운로드',
      donation: '표범 보호 기금 (3%)',
      total: '총 결제 금액',
      refresh: '배송 추적 새로고침',
      shippingProgress: '실시간 배송 진행',
      etaLabel: '예상 도착일',
      searchPlaceholder: '주문 번호, 상품명, 국가 또는 송장 번호 검색…',
      filterLabel: '상태',
      allStatuses: '전체 상태',
      showingCount: (shown: number, total: number) => `${total}건 중 ${shown}건 표시`,
      noMatchTitle: '일치하는 주문이 없습니다',
      noMatchDesc: '필터 조건이나 검색어를 변경해 보세요.',
      resetFilters: '필터 초기화',
      stageLabels: {
        Processing: '준비 중',
        'In Transit': '배송 중',
        Delivered: '배송 완료',
        Cancelled: '취소됨',
      },
    },
    ES: {
      eyebrow: 'HISTORIAL PRIVADO',
      title: 'Mis Pedidos y Recibos',
      subtitle: 'Sigue el envío en tiempo real, tus donaciones de conservación y descarga recibos PDF.',
      signInTitle: 'Inicia sesión para ver tus pedidos',
      signInDesc: 'Inicia sesión con Google para consultar tus pedidos y rastrear envíos.',
      signInBtn: 'Iniciar sesión con Google',
      emptyTitle: 'Sin pedidos aún',
      emptyDesc: 'Tras completar tu compra, verás tu pedido y certificado del 3% aquí.',
      browse: 'Explorar Catálogo',
      downloadPdf: 'Descargar PDF',
      donation: 'Fondo Leopardo (3%)',
      total: 'Total Pagado',
      refresh: 'Actualizar seguimiento',
      shippingProgress: 'Progreso del envío',
      etaLabel: 'Llegada estimada',
      searchPlaceholder: 'Buscar pedido, artículo, país o seguimiento…',
      filterLabel: 'Estado',
      allStatuses: 'Todos los estados',
      showingCount: (shown: number, total: number) => `Mostrando ${shown} de ${total} pedidos`,
      noMatchTitle: 'Ningún pedido coincide',
      noMatchDesc: 'Prueba otro estado o limpia tu búsqueda.',
      resetFilters: 'Restablecer',
      stageLabels: {
        Processing: 'En preparación',
        'In Transit': 'En tránsito',
        Delivered: 'Entregado',
        Cancelled: 'Cancelado',
      },
    },
    DE: {
      eyebrow: 'PRIVATES KUNDENBUCH',
      title: 'Meine Bestellungen & Belege',
      subtitle: 'Verfolgen Sie den Versand in Echtzeit, Naturschutz-Spenden und laden Sie PDF-Belege herunter.',
      signInTitle: 'Anmelden für Bestellübersicht',
      signInDesc: 'Melden Sie sich mit Google an, um Ihre Bestellungen und Sendungsverfolgung zu sehen.',
      signInBtn: 'Mit Google anmelden',
      emptyTitle: 'Noch keine Bestellungen',
      emptyDesc: 'Nach dem Kauf erscheinen Ihre Bestellung und Ihr 3%-Spendenbeleg hier.',
      browse: 'Atelier entdecken',
      downloadPdf: 'PDF laden',
      donation: 'Leoparden-Fonds (3%)',
      total: 'Gesamtbetrag',
      refresh: 'Tracking aktualisieren',
      shippingProgress: 'Live-Versandstatus',
      etaLabel: 'Voraussichtliche Ankunft',
      searchPlaceholder: 'Bestellung, Produkt, Land oder Tracking suchen…',
      filterLabel: 'Status',
      allStatuses: 'Alle Status',
      showingCount: (shown: number, total: number) => `${shown} von ${total} Bestellungen`,
      noMatchTitle: 'Keine passenden Bestellungen',
      noMatchDesc: 'Passen Sie Statusfilter oder Suchbegriff an.',
      resetFilters: 'Zurücksetzen',
      stageLabels: {
        Processing: 'In Bearbeitung',
        'In Transit': 'Unterwegs',
        Delivered: 'Geliefert',
        Cancelled: 'Storniert',
      },
    },
    IT: {
      eyebrow: 'REGISTRO ORDINI PRIVATO',
      title: 'I Miei Ordini & Ricevute',
      subtitle: 'Monitora la spedizione in tempo reale, le donazioni e scarica le ricevute PDF.',
      signInTitle: 'Accedi per vedere gli ordini',
      signInDesc: 'Accedi con Google per consultare in sicurezza lo storico ordini.',
      signInBtn: 'Accedi con Google',
      emptyTitle: 'Nessun ordine',
      emptyDesc: 'Dopo il pagamento, i tuoi ordini e la ricevuta del 3% appariranno qui.',
      browse: 'Esplora Boutique',
      downloadPdf: 'Scarica PDF',
      donation: 'Fondo Leopardo (3%)',
      total: 'Totale Pagato',
      refresh: 'Aggiorna Tracking',
      shippingProgress: 'Stato Spedizione Live',
      etaLabel: 'Arrivo Stimato',
      searchPlaceholder: 'Cerca ID ordine, articolo, paese o tracking…',
      filterLabel: 'Stato',
      allStatuses: 'Tutti gli stati',
      showingCount: (shown: number, total: number) => `${shown} di ${total} ordini`,
      noMatchTitle: 'Nessun ordine trovato',
      noMatchDesc: 'Prova a cambiare il filtro di stato o la ricerca.',
      resetFilters: 'Reimposta',
      stageLabels: {
        Processing: 'In elaborazione',
        'In Transit': 'In transito',
        Delivered: 'Consegnato',
        Cancelled: 'Annullato',
      },
    },
    PT: {
      eyebrow: 'REGISTRO DE PEDIDOS',
      title: 'Meus Pedidos e Recibos',
      subtitle: 'Acompanhe o envio em tempo real, doações de conservação e baixe recibos em PDF.',
      signInTitle: 'Entre para ver seus pedidos',
      signInDesc: 'Faça login com o Google para acessar seu histórico e rastreamento.',
      signInBtn: 'Entrar com Google',
      emptyTitle: 'Nenhum pedido ainda',
      emptyDesc: 'Após o pagamento, seu pedido e comprovante de 3% aparecerão aqui.',
      browse: 'Explorar Bazar',
      downloadPdf: 'Baixar PDF',
      donation: 'Fundo Leopardo (3%)',
      total: 'Total Pago',
      refresh: 'Atualizar Rastreio',
      shippingProgress: 'Progresso do Envio',
      etaLabel: 'Previsão de Entrega',
      searchPlaceholder: 'Buscar pedido, produto, país ou rastreio…',
      filterLabel: 'Status',
      allStatuses: 'Todos os status',
      showingCount: (shown: number, total: number) => `Exibindo ${shown} de ${total} pedidos`,
      noMatchTitle: 'Nenhum pedido encontrado',
      noMatchDesc: 'Ajuste o filtro ou limpe a busca.',
      resetFilters: 'Redefinir',
      stageLabels: {
        Processing: 'Em preparação',
        'In Transit': 'Em trânsito',
        Delivered: 'Entregue',
        Cancelled: 'Cancelado',
      },
    },
    AR: {
      eyebrow: 'سجل الطلبات الخاص',
      title: 'طلباتي والإيصالات',
      subtitle: 'تابع حالة الشحن مباشرة وتبرعات الحفاظ على البيئة وحمّل إيصالات PDF الرسمية.',
      signInTitle: 'سجّل الدخول لعرض طلباتك',
      signInDesc: 'استخدم تسجيل دخول Google للوصول الآمن إلى سجل طلباتك وتتبع الشحنات.',
      signInBtn: 'تسجيل الدخول عبر Google',
      emptyTitle: 'لا توجد طلبات بعد',
      emptyDesc: 'بعد إتمام الدفع، ستظهر تفاصيل طلبك وإيصال التبرع بنسبة 3% هنا.',
      browse: 'استكشف المتجر',
      downloadPdf: 'تنزيل PDF',
      donation: 'صندوق النمر (3%)',
      total: 'الإجمالي المدفوع',
      refresh: 'تحديث التتبع',
      shippingProgress: 'حالة الشحن المباشرة',
      etaLabel: 'الوصول المتوقع',
      searchPlaceholder: 'ابحث برقم الطلب، المنتج، البلد أو التتبع…',
      filterLabel: 'الحالة',
      allStatuses: 'كل الحالات',
      showingCount: (shown: number, total: number) => `عرض ${shown} من ${total} طلب`,
      noMatchTitle: 'لا توجد طلبات مطابقة',
      noMatchDesc: 'جرّب تغيير مرشح الحالة أو مسح البحث.',
      resetFilters: 'إعادة تعيين',
      stageLabels: {
        Processing: 'قيد التجهيز',
        'In Transit': 'في الطريق',
        Delivered: 'تم التوصيل',
        Cancelled: 'ملغي',
      },
    },
    HI: {
      eyebrow: 'निजी ऑर्डर लेज़र',
      title: 'मेरे ऑर्डर और रसीदें',
      subtitle: 'लाइव शिपिंग स्थिति, संरक्षण दान ट्रैक करें और आधिकारिक PDF रसीद डाउनलोड करें।',
      signInTitle: 'अपने ऑर्डर देखने के लिए साइन इन करें',
      signInDesc: 'अपना ऑर्डर इतिहास और लाइव ट्रैकिंग सुरक्षित रूप से देखने के लिए Google से साइन इन करें।',
      signInBtn: 'Google से साइन इन करें',
      emptyTitle: 'अभी कोई ऑर्डर नहीं',
      emptyDesc: 'चेकआउट पूरा करने पर आपका ऑर्डर विवरण और 3% संरक्षण रसीद यहाँ दिखेगी।',
      browse: 'बाज़ार देखें',
      downloadPdf: 'PDF डाउनलोड करें',
      donation: 'तेंदुआ कोष (3%)',
      total: 'कुल भुगतान',
      refresh: 'ट्रैकिंग रीफ़्रेश करें',
      shippingProgress: 'लाइव शिपमेंट प्रगति',
      etaLabel: 'अनुमानित डिलीवरी',
      searchPlaceholder: 'ऑर्डर ID, उत्पाद, देश या ट्रैकिंग # खोजें…',
      filterLabel: 'स्थिति',
      allStatuses: 'सभी स्थितियाँ',
      showingCount: (shown: number, total: number) => `${total} में से ${shown} ऑर्डर दिखाए जा रहे हैं`,
      noMatchTitle: 'फ़िल्टर से कोई ऑर्डर मेल नहीं खाता',
      noMatchDesc: 'स्थिति फ़िल्टर बदलें या खोज साफ़ करें।',
      resetFilters: 'फ़िल्टर रीसेट करें',
      stageLabels: {
        Processing: 'प्रोसेस हो रहा है',
        'In Transit': 'मार्ग में है',
        Delivered: 'डिलीवर हो गया',
        Cancelled: 'रद्द',
      },
    },
  };

  const copy = ordersCopyMap[lang] || ordersCopyMap.EN;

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

  const stepIcon = (stage: TrackingStep['stage']) => {
    if (stage === 'Processing') return Package;
    if (stage === 'In Transit') return Truck;
    return PackageCheck;
  };

  const stageProgressRatio = (stage: TrackingStage) => {
    if (stage === 'Delivered') return 1;
    if (stage === 'In Transit') return 0.66;
    if (stage === 'Processing') return 0.33;
    return 0;
  };

  const hasActiveFilters = statusFilter !== 'ALL' || searchQuery.trim().length > 0;

  return (
    <section aria-labelledby="orders-heading" className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10">
      <div className="pb-6 border-b border-[#C9A86A]/20 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B7355] uppercase">{copy.eyebrow}</p>
          <h1 id="orders-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#0F3D2E] mt-1">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8B7355] mt-1.5 max-w-2xl">{copy.subtitle}</p>
        </div>
        {user && orders.length > 0 && (
          <button
            type="button"
            onClick={() => void handleManualTrackingRefresh()}
            disabled={refreshingTracking}
            className="self-start sm:self-auto bg-white border border-[#C9A86A]/35 text-[#0F3D2E] hover:bg-[#FFF8E8] disabled:opacity-60 rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 transition whitespace-nowrap shrink-0"
          >
            <RefreshCw size={13} className={refreshingTracking ? 'animate-spin text-[#C9A86A]' : 'text-[#C9A86A]'} />
            {copy.refresh}
          </button>
        )}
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
        <>
          {/* Filter & Search Toolbar */}
          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/80 rounded-2xl border border-[#C9A86A]/20 p-3 sm:p-4">
            <div className="relative flex-1">
              <Search size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8B7355] pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="w-full bg-[#FFFBF0] border border-[#C9A86A]/25 rounded-full pl-9 pr-9 py-2 text-xs sm:text-sm text-[#0F3D2E] placeholder:text-[#8B7355]/70 focus:outline-none focus:border-[#0F3D2E] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8B7355] hover:text-[#0F3D2E] transition"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[#8B7355] font-medium">
                <Filter size={13} className="text-[#C9A86A]" />
                <span>{copy.filterLabel}:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OrderStatusFilter)}
                  aria-label={copy.filterLabel}
                  className="bg-[#FFFBF0] border border-[#C9A86A]/30 rounded-full px-3.5 py-2 text-xs font-semibold text-[#0F3D2E] focus:outline-none focus:border-[#0F3D2E] transition cursor-pointer"
                >
                  <option value="ALL">{copy.allStatuses}</option>
                  <option value="Processing">{copy.stageLabels.Processing}</option>
                  <option value="In Transit">{copy.stageLabels['In Transit']}</option>
                  <option value="Delivered">{copy.stageLabels.Delivered}</option>
                  <option value="Cancelled">{copy.stageLabels.Cancelled}</option>
                </select>
              </label>

              <span className="text-xs text-[#8B7355] tabular-nums whitespace-nowrap">
                {copy.showingCount(filteredOrders.length, orders.length)}
              </span>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="glass-card rounded-[24px] p-10 text-center mt-6 max-w-lg mx-auto">
              <h2 className="font-display text-2xl font-medium text-[#0F3D2E]">{copy.noMatchTitle}</h2>
              <p className="text-sm text-[#8B7355] mt-2 leading-6">{copy.noMatchDesc}</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={() => {
                    setStatusFilter('ALL');
                    setSearchQuery('');
                  }}
                  className="mt-5 bg-[#0F3D2E] text-white rounded-full px-5 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] transition"
                >
                  {copy.resetFilters}
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-5 mt-6">
              {filteredOrders.map((order) => {
                const st = statusBadge(order.status);
                const StatusIcon = st.icon;
                const tracking = trackingMap[order.id];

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

                    {/* Live Shipping Tracking Steps */}
                    {tracking && (
                      <div className="mt-4 rounded-2xl bg-[#FFFBF0] border border-[#C9A86A]/20 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#0F3D2E]">
                            <Truck size={14} className="text-[#C9A86A]" />
                            <span>{copy.shippingProgress}:</span>
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={tracking.currentStage}
                                initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                className="text-emerald-700 inline-block"
                              >
                                {copy.stageLabels[tracking.currentStage]}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                          <div className="text-[11px] text-[#8B7355] tabular-nums">
                            {tracking.carrier} • {tracking.trackingNumber}
                          </div>
                        </div>

                        {tracking.currentStage === 'Cancelled' ? (
                          <div className="mt-3 text-xs text-red-700 flex items-center gap-2">
                            <XCircle size={14} /> {tracking.location} — Dispatch halted
                          </div>
                        ) : (
                          <>
                            {/* Smooth animated progress track */}
                            <div className="mt-3 h-1.5 w-full rounded-full bg-[#C9A86A]/15 overflow-hidden">
                              <motion.div
                                className="h-full w-full rounded-full bg-gradient-to-r from-[#0F3D2E] via-[#1A5C45] to-[#C9A86A] origin-left"
                                initial={prefersReducedMotion ? false : { scaleX: 0 }}
                                animate={{ scaleX: stageProgressRatio(tracking.currentStage) }}
                                transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                              />
                            </div>

                            <div className="mt-3.5 grid grid-cols-1 sm:grid-cols-3 gap-3">
                              {tracking.steps.map((step, idx) => {
                                const StepIcon = stepIcon(step.stage);
                                const isDone = step.completed;
                                const isCurrent = step.active;
                                return (
                                  <motion.div
                                    key={step.stage}
                                    initial={prefersReducedMotion ? false : { opacity: 0, y: 6 }}
                                    animate={{
                                      opacity: isDone || isCurrent ? 1 : 0.65,
                                      y: 0,
                                      scale: isCurrent ? 1.01 : 1,
                                    }}
                                    transition={{
                                      duration: 0.3,
                                      delay: prefersReducedMotion ? 0 : idx * 0.05,
                                      ease: [0.16, 1, 0.3, 1],
                                    }}
                                    className={`rounded-xl p-3 border transition-colors duration-300 ${
                                      isCurrent
                                        ? 'bg-white border-[#0F3D2E] shadow-sm'
                                        : isDone
                                          ? 'bg-emerald-50/70 border-emerald-200'
                                          : 'bg-white/60 border-[#C9A86A]/15'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <span
                                          className={`w-6 h-6 rounded-full flex items-center justify-center text-[11px] font-bold transition-colors duration-300 ${
                                            isCurrent
                                              ? 'bg-[#0F3D2E] text-[#C9A86A]'
                                              : isDone
                                                ? 'bg-emerald-600 text-white'
                                                : 'bg-[#FFF8E8] text-[#8B7355] border border-[#C9A86A]/25'
                                          }`}
                                        >
                                          <StepIcon size={12} />
                                        </span>
                                        <span className="text-xs font-semibold text-[#0F3D2E]">
                                          {idx + 1}. {copy.stageLabels[step.stage]}
                                        </span>
                                      </div>
                                      <AnimatePresence mode="wait" initial={false}>
                                        {isDone ? (
                                          <motion.span
                                            key="done"
                                            initial={prefersReducedMotion ? false : { scale: 0.6, opacity: 0 }}
                                            animate={{ scale: 1, opacity: 1 }}
                                            exit={prefersReducedMotion ? undefined : { scale: 0.6, opacity: 0 }}
                                            transition={{ duration: 0.2 }}
                                            className="shrink-0"
                                          >
                                            <CheckCircle2 size={14} className="text-emerald-600" />
                                          </motion.span>
                                        ) : isCurrent ? (
                                          <motion.span
                                            key="active"
                                            initial={prefersReducedMotion ? false : { opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                                            className="shrink-0 text-[10px] font-semibold text-[#C9A86A]"
                                          >
                                            Active
                                          </motion.span>
                                        ) : null}
                                      </AnimatePresence>
                                    </div>
                                    <p className="text-[11px] text-[#8B7355] mt-1.5 leading-4">{step.detail}</p>
                                  </motion.div>
                                );
                              })}
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B7355]">
                              <AnimatePresence mode="wait" initial={false}>
                                <motion.span
                                  key={tracking.location}
                                  initial={prefersReducedMotion ? false : { opacity: 0, x: -4 }}
                                  animate={{ opacity: 1, x: 0 }}
                                  exit={prefersReducedMotion ? undefined : { opacity: 0, x: 4 }}
                                  transition={{ duration: 0.2 }}
                                  className="inline-flex items-center gap-1.5"
                                >
                                  <MapPin size={12} className="text-[#C9A86A]" /> {tracking.location}
                                </motion.span>
                              </AnimatePresence>
                              <span className="font-medium text-[#0F3D2E]">
                                {copy.etaLabel}: {tracking.estimatedDelivery}
                              </span>
                            </div>
                          </>
                        )}
                      </div>
                    )}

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
        </>
      )}
    </section>
  );
}
