import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Clock,
  Download,
  Filter,
  Leaf,
  LogIn,
  MapPin,
  MessageSquarePlus,
  Package,
  PackageCheck,
  Receipt,
  RefreshCw,
  Search,
  ShoppingBag,
  Star,
  Truck,
  X,
  XCircle,
} from 'lucide-react';
import { formatPrice, type CurrencyCode } from '../lib/currencies';
import {
  fetchOrdersFromFirestore,
  fetchUserReviewsInFirestore,
  saveOrderReviewInFirestore,
  type OrderRecord,
  type ReviewRecord,
} from '../lib/firestoreService';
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

interface OrdersCopy {
  eyebrow: string;
  title: string;
  subtitle: string;
  signInTitle: string;
  signInDesc: string;
  signInBtn: string;
  loadingOrders: string;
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
  clearSearch: string;
  filterLabel: string;
  allStatuses: string;
  showingCount: (shown: number, total: number) => string;
  noMatchTitle: string;
  noMatchDesc: string;
  resetFilters: string;
  activeBadge: string;
  dispatchHalted: string;
  leaveReview: string;
  editReview: string;
  yourReviewLabel: string;
  reviewModalTitle: string;
  ratePurchase: string;
  reviewCommentLabel: string;
  reviewPlaceholder: string;
  submitReview: string;
  updateReview: string;
  savingReview: string;
  cancelReview: string;
  reviewPublishedToast: string;
  reviewUpdatedToast: string;
  reviewErrorToast: string;
  orderStatusLabels: Record<OrderRecord['status'], string>;
  stageLabels: {
    Processing: string;
    'In Transit': string;
    Delivered: string;
    Cancelled: string;
  };
}

const ORDERS_COPY: Partial<Record<Lang, OrdersCopy>> & { EN: OrdersCopy } = {
  EN: {
    eyebrow: 'PRIVATE CLIENT LEDGER',
    title: 'My Orders & Receipts',
    subtitle: 'Track live shipping progress, conservation donations, leave verified reviews, and download official PDF receipts.',
    signInTitle: 'Sign in to view your orders',
    signInDesc: 'Use Google Sign-In to securely access your Rosette Bazaar order history and live shipment tracking.',
    signInBtn: 'Sign in with Google',
    loadingOrders: 'Loading your orders…',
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
    clearSearch: 'Clear search',
    filterLabel: 'Status',
    allStatuses: 'All Statuses',
    showingCount: (shown, total) => `Showing ${shown} of ${total} orders`,
    noMatchTitle: 'No orders match your filter',
    noMatchDesc: 'Try adjusting the shipping status filter or clearing your search term.',
    resetFilters: 'Reset Filters',
    activeBadge: 'Active',
    dispatchHalted: 'Dispatch halted',
    leaveReview: 'Leave a Review',
    editReview: 'Edit Review',
    yourReviewLabel: 'Your Verified Review',
    reviewModalTitle: 'Rate & Review Your Order',
    ratePurchase: 'Your Rating',
    reviewCommentLabel: 'Review Comment',
    reviewPlaceholder: 'Share your experience with craftsmanship, silk feel, packaging, and delivery…',
    submitReview: 'Publish Review',
    updateReview: 'Update Review',
    savingReview: 'Saving…',
    cancelReview: 'Cancel',
    reviewPublishedToast: 'Thank you! Your review has been saved.',
    reviewUpdatedToast: 'Your review has been updated.',
    reviewErrorToast: 'Could not save review right now.',
    orderStatusLabels: {
      fulfilled: 'Fulfilled',
      paid: 'Paid',
      cancelled: 'Cancelled',
      pending: 'Pending',
    },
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
    subtitle: 'ติดตามสถานะการจัดส่งแบบเรียลไทม์ ยอดบริจาคเพื่อการอนุรักษ์ เขียนรีวิวสินค้า และดาวน์โหลดใบเสร็จ PDF',
    signInTitle: 'เข้าสู่ระบบเพื่อดูคำสั่งซื้อของคุณ',
    signInDesc: 'เข้าสู่ระบบด้วย Google เพื่อดูประวัติการสั่งซื้อและสถานะการจัดส่งแบบเรียลไทม์อย่างปลอดภัย',
    signInBtn: 'เข้าสู่ระบบด้วย Google',
    loadingOrders: 'กำลังโหลดคำสั่งซื้อของคุณ…',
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
    clearSearch: 'ล้างคำค้นหา',
    filterLabel: 'สถานะ',
    allStatuses: 'ทุกสถานะ',
    showingCount: (shown, total) => `แสดง ${shown} จาก ${total} คำสั่งซื้อ`,
    noMatchTitle: 'ไม่พบคำสั่งซื้อที่ตรงกับตัวกรอง',
    noMatchDesc: 'ลองเปลี่ยนตัวกรองสถานะหรือล้างคำค้นหา',
    resetFilters: 'ล้างตัวกรอง',
    activeBadge: 'กำลังดำเนินการ',
    dispatchHalted: 'ระงับการจัดส่ง',
    leaveReview: 'เขียนรีวิว',
    editReview: 'แก้ไขรีวิว',
    yourReviewLabel: 'รีวิวของคุณ',
    reviewModalTitle: 'ให้คะแนนและเขียนรีวิวคำสั่งซื้อ',
    ratePurchase: 'คะแนนความพึงพอใจ',
    reviewCommentLabel: 'ความคิดเห็นของคุณ',
    reviewPlaceholder: 'เล่าประสบการณ์เกี่ยวกับงานฝีมือ เนื้อผ้าไหม บรรจุภัณฑ์ และการจัดส่ง…',
    submitReview: 'ส่งรีวิว',
    updateReview: 'อัปเดตรีวิว',
    savingReview: 'กำลังบันทึก…',
    cancelReview: 'ยกเลิก',
    reviewPublishedToast: 'ขอบคุณค่ะ! บันทึกรีวิวของคุณเรียบร้อยแล้ว',
    reviewUpdatedToast: 'อัปเดตรีวิวของคุณเรียบร้อยแล้ว',
    reviewErrorToast: 'ไม่สามารถบันทึกรีวิวได้ในขณะนี้',
    orderStatusLabels: {
      fulfilled: 'จัดส่งแล้ว',
      paid: 'ชำระแล้ว',
      cancelled: 'ยกเลิกแล้ว',
      pending: 'รอดำเนินการ',
    },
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
    subtitle: 'Suivez l’expédition en temps réel, vos dons, publiez un avis et téléchargez vos reçus PDF.',
    signInTitle: 'Connectez-vous pour voir vos commandes',
    signInDesc: 'Connectez-vous avec Google pour accéder en toute sécurité à vos commandes et au suivi d’expédition.',
    signInBtn: 'Se connecter avec Google',
    loadingOrders: 'Chargement de vos commandes…',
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
    clearSearch: 'Effacer la recherche',
    filterLabel: 'Statut',
    allStatuses: 'Tous les statuts',
    showingCount: (shown, total) => `${shown} sur ${total} commandes`,
    noMatchTitle: 'Aucune commande correspondante',
    noMatchDesc: 'Modifiez le filtre de statut ou réinitialisez la recherche.',
    resetFilters: 'Réinitialiser',
    activeBadge: 'En cours',
    dispatchHalted: 'Expédition suspendue',
    leaveReview: 'Laisser un avis',
    editReview: 'Modifier l’avis',
    yourReviewLabel: 'Votre avis vérifié',
    reviewModalTitle: 'Évaluer votre commande',
    ratePurchase: 'Votre note',
    reviewCommentLabel: 'Votre commentaire',
    reviewPlaceholder: 'Partagez votre ressenti sur la qualité de la soie, les finitions et la livraison…',
    submitReview: 'Publier l’avis',
    updateReview: 'Mettre à jour',
    savingReview: 'Enregistrement…',
    cancelReview: 'Annuler',
    reviewPublishedToast: 'Merci ! Votre avis a été enregistré.',
    reviewUpdatedToast: 'Votre avis a bien été mis à jour.',
    reviewErrorToast: 'Impossible d’enregistrer votre avis.',
    orderStatusLabels: {
      fulfilled: 'Expédiée',
      paid: 'Payée',
      cancelled: 'Annulée',
      pending: 'En attente',
    },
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
    subtitle: 'リアルタイム配送状況・保護寄付の確認、レビュー投稿、公式PDF領収書のダウンロードが可能です。',
    signInTitle: 'サインインして注文を表示',
    signInDesc: 'Googleサインインで注文履歴と配送状況を安全にご確認いただけます。',
    signInBtn: 'Googleでサインイン',
    loadingOrders: '注文を読み込んでいます…',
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
    clearSearch: '検索をクリア',
    filterLabel: 'ステータス',
    allStatuses: 'すべて',
    showingCount: (shown, total) => `${total}件中 ${shown}件を表示`,
    noMatchTitle: '一致する注文がありません',
    noMatchDesc: 'フィルターまたは検索キーワードを変更してください。',
    resetFilters: 'リセット',
    activeBadge: '進行中',
    dispatchHalted: '発送停止',
    leaveReview: 'レビューを書く',
    editReview: 'レビューを編集',
    yourReviewLabel: '投稿済みレビュー',
    reviewModalTitle: 'ご注文の評価・レビュー',
    ratePurchase: '評価（5段階）',
    reviewCommentLabel: 'レビュー内容',
    reviewPlaceholder: '質感やデザイン、梱包や配送についてのご感想をお聞かせください…',
    submitReview: 'レビューを投稿',
    updateReview: 'レビューを更新',
    savingReview: '保存中…',
    cancelReview: 'キャンセル',
    reviewPublishedToast: 'ありがとうございます！レビューを保存しました。',
    reviewUpdatedToast: 'レビューを更新しました。',
    reviewErrorToast: 'レビューを保存できませんでした。',
    orderStatusLabels: {
      fulfilled: '配送済み',
      paid: '支払済み',
      cancelled: 'キャンセル',
      pending: '保留中',
    },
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
    subtitle: '实时追踪国际物流进度、查看公益捐赠、撰写评价并下载官方 PDF 收据。',
    signInTitle: '登录查看您的订单',
    signInDesc: '使用 Google 账号安全访问您的 Rosette Bazaar 订单历史和实时追踪信息。',
    signInBtn: '使用 Google 登录',
    loadingOrders: '正在加载您的订单…',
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
    clearSearch: '清空搜索',
    filterLabel: '状态',
    allStatuses: '全部状态',
    showingCount: (shown, total) => `显示 ${shown} / ${total} 笔订单`,
    noMatchTitle: '未找到匹配的订单',
    noMatchDesc: '请调整状态筛选或清空搜索关键词。',
    resetFilters: '重置筛选',
    activeBadge: '进行中',
    dispatchHalted: '配送已暂停',
    leaveReview: '撰写评价',
    editReview: '编辑评价',
    yourReviewLabel: '您的已验证评价',
    reviewModalTitle: '为本次订单评分与评价',
    ratePurchase: '满意度评分',
    reviewCommentLabel: '评价正文',
    reviewPlaceholder: '分享您对材质、豹纹工艺、包装与国际直邮的体验…',
    submitReview: '发布评价',
    updateReview: '更新评价',
    savingReview: '保存中…',
    cancelReview: '取消',
    reviewPublishedToast: '感谢反馈！您的评价已保存。',
    reviewUpdatedToast: '您的评价已更新。',
    reviewErrorToast: '暂时无法保存评价。',
    orderStatusLabels: {
      fulfilled: '已完成',
      paid: '已支付',
      cancelled: '已取消',
      pending: '待处理',
    },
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
    subtitle: '실시간 배송 추적, 표범 보호 기부금 확인, 리뷰 작성 및 공식 PDF 영수증 다운로드.',
    signInTitle: '로그인하여 주문 확인',
    signInDesc: 'Google 로그인으로 주문 내역과 실시간 배송 추적을 안전하게 확인하세요.',
    signInBtn: 'Google로 로그인',
    loadingOrders: '주문 내역을 불러오는 중…',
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
    clearSearch: '검색 지우기',
    filterLabel: '상태',
    allStatuses: '전체 상태',
    showingCount: (shown, total) => `${total}건 중 ${shown}건 표시`,
    noMatchTitle: '일치하는 주문이 없습니다',
    noMatchDesc: '필터 조건이나 검색어를 변경해 보세요.',
    resetFilters: '필터 초기화',
    activeBadge: '진행 중',
    dispatchHalted: '발송 중단됨',
    leaveReview: '리뷰 남기기',
    editReview: '리뷰 수정',
    yourReviewLabel: '내 인증 리뷰',
    reviewModalTitle: '주문 평점 및 리뷰 작성',
    ratePurchase: '별점 평가',
    reviewCommentLabel: '리뷰 내용',
    reviewPlaceholder: '원단 퀄리티, 패키징 및 배송 경험을 공유해 주세요…',
    submitReview: '리뷰 등록',
    updateReview: '리뷰 수정 완료',
    savingReview: '저장 중…',
    cancelReview: '취소',
    reviewPublishedToast: '감사합니다! 리뷰가 등록되었습니다.',
    reviewUpdatedToast: '리뷰가 수정되었습니다.',
    reviewErrorToast: '리뷰를 저장할 수 없습니다.',
    orderStatusLabels: {
      fulfilled: '배송 완료',
      paid: '결제 완료',
      cancelled: '취소됨',
      pending: '대기 중',
    },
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
    subtitle: 'Sigue el envío en tiempo real, tus donaciones, deja reseñas verificadas y descarga recibos PDF.',
    signInTitle: 'Inicia sesión para ver tus pedidos',
    signInDesc: 'Inicia sesión con Google para consultar tus pedidos y rastrear envíos.',
    signInBtn: 'Iniciar sesión con Google',
    loadingOrders: 'Cargando tus pedidos…',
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
    clearSearch: 'Limpiar búsqueda',
    filterLabel: 'Estado',
    allStatuses: 'Todos los estados',
    showingCount: (shown, total) => `Mostrando ${shown} de ${total} pedidos`,
    noMatchTitle: 'Ningún pedido coincide',
    noMatchDesc: 'Prueba otro estado o limpia tu búsqueda.',
    resetFilters: 'Restablecer',
    activeBadge: 'Activo',
    dispatchHalted: 'Envío detenido',
    leaveReview: 'Dejar Reseña',
    editReview: 'Editar Reseña',
    yourReviewLabel: 'Tu reseña verificada',
    reviewModalTitle: 'Valora tu compra',
    ratePurchase: 'Puntuación',
    reviewCommentLabel: 'Comentario',
    reviewPlaceholder: 'Comparte tu opinión sobre los materiales, diseño y envío…',
    submitReview: 'Publicar Reseña',
    updateReview: 'Actualizar Reseña',
    savingReview: 'Guardando…',
    cancelReview: 'Cancelar',
    reviewPublishedToast: '¡Gracias! Tu reseña ha sido guardada.',
    reviewUpdatedToast: 'Tu reseña ha sido actualizada.',
    reviewErrorToast: 'No pudimos guardar la reseña.',
    orderStatusLabels: {
      fulfilled: 'Completado',
      paid: 'Pagado',
      cancelled: 'Cancelado',
      pending: 'Pendiente',
    },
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
    subtitle: 'Verfolgen Sie Versand, Naturschutz-Spenden, verfassen Sie Bewertungen und laden Sie PDF-Belege herunter.',
    signInTitle: 'Anmelden für Bestellübersicht',
    signInDesc: 'Melden Sie sich mit Google an, um Ihre Bestellungen und Sendungsverfolgung zu sehen.',
    signInBtn: 'Mit Google anmelden',
    loadingOrders: 'Bestellungen werden geladen…',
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
    clearSearch: 'Suche leeren',
    filterLabel: 'Status',
    allStatuses: 'Alle Status',
    showingCount: (shown, total) => `${shown} von ${total} Bestellungen`,
    noMatchTitle: 'Keine passenden Bestellungen',
    noMatchDesc: 'Passen Sie Statusfilter oder Suchbegriff an.',
    resetFilters: 'Zurücksetzen',
    activeBadge: 'Aktiv',
    dispatchHalted: 'Versand gestoppt',
    leaveReview: 'Bewertung schreiben',
    editReview: 'Bewertung bearbeiten',
    yourReviewLabel: 'Ihre verifizierte Bewertung',
    reviewModalTitle: 'Bestellung bewerten',
    ratePurchase: 'Ihre Bewertung',
    reviewCommentLabel: 'Kommentar',
    reviewPlaceholder: 'Teilen Sie Ihre Eindrücke zu Seidenqualität, Design und Lieferung…',
    submitReview: 'Bewertung senden',
    updateReview: 'Bewertung aktualisieren',
    savingReview: 'Wird gespeichert…',
    cancelReview: 'Abbrechen',
    reviewPublishedToast: 'Vielen Dank! Ihre Bewertung wurde gespeichert.',
    reviewUpdatedToast: 'Ihre Bewertung wurde aktualisiert.',
    reviewErrorToast: 'Bewertung konnte nicht gespeichert werden.',
    orderStatusLabels: {
      fulfilled: 'Ausgeführt',
      paid: 'Bezahlt',
      cancelled: 'Storniert',
      pending: 'Ausstehend',
    },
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
    subtitle: 'Monitora la spedizione dal vivo, le donazioni, lascia recensioni verificate e scarica ricevute PDF.',
    signInTitle: 'Accedi per vedere gli ordini',
    signInDesc: 'Accedi con Google per consultare in sicurezza lo storico ordini.',
    signInBtn: 'Accedi con Google',
    loadingOrders: 'Caricamento ordini…',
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
    clearSearch: 'Cancella ricerca',
    filterLabel: 'Stato',
    allStatuses: 'Tutti gli stati',
    showingCount: (shown, total) => `${shown} di ${total} ordini`,
    noMatchTitle: 'Nessun ordine trovato',
    noMatchDesc: 'Prova a cambiare il filtro di stato o la ricerca.',
    resetFilters: 'Reimposta',
    activeBadge: 'Attivo',
    dispatchHalted: 'Spedizione sospesa',
    leaveReview: 'Lascia una Recensione',
    editReview: 'Modifica Recensione',
    yourReviewLabel: 'La tua recensione verificata',
    reviewModalTitle: 'Valuta il tuo ordine',
    ratePurchase: 'Valutazione',
    reviewCommentLabel: 'Commento',
    reviewPlaceholder: 'Racconta la tua esperienza con la seta, i dettagli e la spedizione…',
    submitReview: 'Pubblica Recensione',
    updateReview: 'Aggiorna Recensione',
    savingReview: 'Salvataggio…',
    cancelReview: 'Annulla',
    reviewPublishedToast: 'Grazie! La tua recensione è stata salvata.',
    reviewUpdatedToast: 'La tua recensione è stata aggiornata.',
    reviewErrorToast: 'Impossibile salvare la recensione ora.',
    orderStatusLabels: {
      fulfilled: 'Evaso',
      paid: 'Pagato',
      cancelled: 'Annullato',
      pending: 'In sospeso',
    },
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
    subtitle: 'Acompanhe o envio, doações de conservação, envie avaliações e baixe recibos em PDF.',
    signInTitle: 'Entre para ver seus pedidos',
    signInDesc: 'Faça login com o Google para acessar seu histórico e rastreamento.',
    signInBtn: 'Entrar com Google',
    loadingOrders: 'Carregando seus pedidos…',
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
    clearSearch: 'Limpar busca',
    filterLabel: 'Status',
    allStatuses: 'Todos os status',
    showingCount: (shown, total) => `Exibindo ${shown} de ${total} pedidos`,
    noMatchTitle: 'Nenhum pedido encontrado',
    noMatchDesc: 'Ajuste o filtro ou limpe a busca.',
    resetFilters: 'Redefinir',
    activeBadge: 'Ativo',
    dispatchHalted: 'Envio suspenso',
    leaveReview: 'Avaliar Pedido',
    editReview: 'Editar Avaliação',
    yourReviewLabel: 'Sua avaliação verificada',
    reviewModalTitle: 'Avalie sua compra',
    ratePurchase: 'Sua nota',
    reviewCommentLabel: 'Comentário',
    reviewPlaceholder: 'Compartilhe sua impressão sobre acabamento, tecidos e entrega…',
    submitReview: 'Enviar Avaliação',
    updateReview: 'Atualizar Avaliação',
    savingReview: 'Salvando…',
    cancelReview: 'Cancelar',
    reviewPublishedToast: 'Obrigado! Sua avaliação foi publicada.',
    reviewUpdatedToast: 'Sua avaliação foi atualizada.',
    reviewErrorToast: 'Não foi possível salvar a avaliação.',
    orderStatusLabels: {
      fulfilled: 'Enviado',
      paid: 'Pago',
      cancelled: 'Cancelado',
      pending: 'Pendente',
    },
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
    subtitle: 'تابع الشحن مباشرة وتبرعات البيئة وأضف تقييمك الموثق وحمّل إيصالات PDF الرسمية.',
    signInTitle: 'سجّل الدخول لعرض طلباتك',
    signInDesc: 'استخدم تسجيل دخول Google للوصول الآمن إلى سجل طلباتك وتتبع الشحنات.',
    signInBtn: 'تسجيل الدخول عبر Google',
    loadingOrders: 'جارٍ تحميل طلباتك…',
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
    clearSearch: 'مسح البحث',
    filterLabel: 'الحالة',
    allStatuses: 'كل الحالات',
    showingCount: (shown, total) => `عرض ${shown} من ${total} طلب`,
    noMatchTitle: 'لا توجد طلبات مطابقة',
    noMatchDesc: 'جرّب تغيير مرشح الحالة أو مسح البحث.',
    resetFilters: 'إعادة تعيين',
    activeBadge: 'نشط',
    dispatchHalted: 'تم إيقاف الشحن',
    leaveReview: 'أضف تقييماً',
    editReview: 'تعديل التقييم',
    yourReviewLabel: 'تقييمك الموثق',
    reviewModalTitle: 'تقييم الطلب والتعليق',
    ratePurchase: 'التقييم بالنجوم',
    reviewCommentLabel: 'التعليق',
    reviewPlaceholder: 'شاركنا رأيك في جودة الحرير والتغليف والتوصيل…',
    submitReview: 'نشر التقييم',
    updateReview: 'تحديث التقييم',
    savingReview: 'جارٍ الحفظ…',
    cancelReview: 'إلغاء',
    reviewPublishedToast: 'شكراً لك! تم حفظ تقييمك بنجاح.',
    reviewUpdatedToast: 'تم تحديث تقييمك.',
    reviewErrorToast: 'تعذر حفظ التقييم حالياً.',
    orderStatusLabels: {
      fulfilled: 'مكتمل',
      paid: 'مدفوع',
      cancelled: 'ملغي',
      pending: 'قيد الانتظار',
    },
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
    subtitle: 'लाइव शिपिंग स्थिति, संरक्षण दान ट्रैक करें, समीक्षा लिखें और आधिकारिक PDF रसीद डाउनलोड करें।',
    signInTitle: 'अपने ऑर्डर देखने के लिए साइन इन करें',
    signInDesc: 'अपना ऑर्डर इतिहास और लाइव ट्रैकिंग सुरक्षित रूप से देखने के लिए Google से साइन इन करें।',
    signInBtn: 'Google से साइन इन करें',
    loadingOrders: 'आपके ऑर्डर लोड हो रहे हैं…',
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
    clearSearch: 'खोज साफ़ करें',
    filterLabel: 'स्थिति',
    allStatuses: 'सभी स्थितियाँ',
    showingCount: (shown, total) => `${total} में से ${shown} ऑर्डर दिखाए जा रहे हैं`,
    noMatchTitle: 'फ़िल्टर से कोई ऑर्डर मेल नहीं खाता',
    noMatchDesc: 'स्थिति फ़िल्टर बदलें या खोज साफ़ करें।',
    resetFilters: 'फ़िल्टर रीसेट करें',
    activeBadge: 'सक्रिय',
    dispatchHalted: 'प्रेषण रुका हुआ है',
    leaveReview: 'समीक्षा लिखें',
    editReview: 'समीक्षा संपादित करें',
    yourReviewLabel: 'आपकी सत्यापित समीक्षा',
    reviewModalTitle: 'अपने ऑर्डर को रेट करें',
    ratePurchase: 'आपकी रेटिंग',
    reviewCommentLabel: 'समीक्षा टिप्पणी',
    reviewPlaceholder: 'शिल्प कौशल, रेशम की गुणवत्ता और डिलीवरी का अनुभव साझा करें…',
    submitReview: 'समीक्षा प्रकाशित करें',
    updateReview: 'समीक्षा अपडेट करें',
    savingReview: 'सहेजा जा रहा है…',
    cancelReview: 'रद्द करें',
    reviewPublishedToast: 'धन्यवाद! आपकी समीक्षा सहेजी गई।',
    reviewUpdatedToast: 'आपकी समीक्षा अपडेट हो गई है।',
    reviewErrorToast: 'अभी समीक्षा सहेजी नहीं जा सकी।',
    orderStatusLabels: {
      fulfilled: 'पूर्ण',
      paid: 'भुगतान किया गया',
      cancelled: 'रद्द',
      pending: 'लंबित',
    },
    stageLabels: {
      Processing: 'प्रोसेस हो रहा है',
      'In Transit': 'मार्ग में है',
      Delivered: 'डिलीवर हो गया',
      Cancelled: 'रद्द',
    },
  },
};

export default function MyOrdersSection({
  lang,
  currency,
  onBrowseMarketplace,
  toast,
}: MyOrdersSectionProps) {
  const { user, authReady, signIn } = useFirebase();
  const prefersReducedMotion = useReducedMotion();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [reviewsByOrderId, setReviewsByOrderId] = useState<Record<string, ReviewRecord>>({});
  const [trackingMap, setTrackingMap] = useState<Record<string, OrderTrackingInfo>>({});
  const [loading, setLoading] = useState(false);
  const [refreshingTracking, setRefreshingTracking] = useState(false);
  const [statusFilter, setStatusFilter] = useState<OrderStatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Review Modal State
  const [reviewTargetOrder, setReviewTargetOrder] = useState<OrderRecord | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewHoverRating, setReviewHoverRating] = useState<number | null>(null);
  const [reviewComment, setReviewComment] = useState('');
  const [savingReview, setSavingReview] = useState(false);

  const copy = ORDERS_COPY[lang] || ORDERS_COPY.EN;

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
        const [list, userReviews] = await Promise.all([
          fetchOrdersFromFirestore(user.uid, false),
          fetchUserReviewsInFirestore(user.uid).catch(() => [] as ReviewRecord[]),
        ]);
        if (!active) return;
        setOrders(list);
        const map: Record<string, ReviewRecord> = {};
        for (const rev of userReviews) {
          if (rev.orderId) map[rev.orderId] = rev;
        }
        setReviewsByOrderId(map);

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

  const openReviewModal = (order: OrderRecord) => {
    const existing = reviewsByOrderId[order.id];
    setReviewTargetOrder(order);
    setReviewRating(existing?.rating ?? 5);
    setReviewHoverRating(null);
    setReviewComment(existing?.comment ?? '');
  };

  const closeReviewModal = () => {
    if (savingReview) return;
    setReviewTargetOrder(null);
    setReviewHoverRating(null);
  };

  const handleReviewSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!user || !reviewTargetOrder || savingReview) return;
    const trimmed = reviewComment.trim();
    if (!trimmed) {
      toast(copy.reviewPlaceholder);
      return;
    }

    const existing = reviewsByOrderId[reviewTargetOrder.id];
    const productSummary = reviewTargetOrder.items
      .map((i) => i.title_en)
      .filter(Boolean)
      .join(', ') || 'Rosette Bazaar Creation';

    setSavingReview(true);
    try {
      const saved = await saveOrderReviewInFirestore(user, {
        orderId: reviewTargetOrder.id,
        productTitle: productSummary,
        rating: reviewRating,
        comment: trimmed,
        lang,
        existingReviewId: existing?.id,
      });
      setReviewsByOrderId((prev) => ({
        ...prev,
        [reviewTargetOrder.id]: saved,
      }));
      toast(existing ? copy.reviewUpdatedToast : copy.reviewPublishedToast);
      setReviewTargetOrder(null);
    } catch {
      toast(copy.reviewErrorToast);
    } finally {
      setSavingReview(false);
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

  const statusBadge = (status: OrderRecord['status']) => {
    switch (status) {
      case 'fulfilled':
        return {
          icon: Truck,
          cls: 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-200 border-emerald-200 dark:border-emerald-700/50',
          label: copy.orderStatusLabels.fulfilled,
        };
      case 'paid':
        return {
          icon: CheckCircle2,
          cls: 'bg-[#FFF8E8] dark:bg-[#133528] text-[#0F3D2E] dark:text-[#F7F1E1] border-[#C9A86A]/40',
          label: copy.orderStatusLabels.paid,
        };
      case 'cancelled':
        return {
          icon: XCircle,
          cls: 'bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-200 border-red-200 dark:border-red-800/50',
          label: copy.orderStatusLabels.cancelled,
        };
      default:
        return {
          icon: Clock,
          cls: 'bg-amber-50 dark:bg-amber-950/50 text-amber-800 dark:text-amber-200 border-amber-200 dark:border-amber-700/50',
          label: copy.orderStatusLabels.pending,
        };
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
          <p className="text-[11px] font-semibold tracking-[0.18em] text-[#8B7355] dark:text-[#D4B98A] uppercase">
            {copy.eyebrow}
          </p>
          <h1 id="orders-heading" className="font-display text-3xl sm:text-4xl font-medium text-[#0F3D2E] dark:text-[#FFF8E7] mt-1">
            {copy.title}
          </h1>
          <p className="text-sm text-[#8B7355] dark:text-[#D4B98A]/85 mt-1.5 max-w-2xl">{copy.subtitle}</p>
        </div>
        {user && orders.length > 0 && (
          <button
            type="button"
            onClick={() => void handleManualTrackingRefresh()}
            disabled={refreshingTracking}
            className="self-start sm:self-auto bg-white dark:bg-[#102F23] border border-[#C9A86A]/35 text-[#0F3D2E] dark:text-[#FFF8E7] hover:bg-[#FFF8E8] dark:hover:bg-[#174030] disabled:opacity-60 rounded-full px-4 py-2 text-xs font-semibold inline-flex items-center gap-2 transition whitespace-nowrap shrink-0"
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
          <h2 className="font-display text-2xl font-medium mt-4 text-[#0F3D2E] dark:text-[#FFF8E7]">
            {copy.signInTitle}
          </h2>
          <p className="text-sm text-[#8B7355] dark:text-[#D4B98A]/85 mt-2 leading-6">{copy.signInDesc}</p>
          <button
            type="button"
            onClick={() => signIn().catch(() => toast('Sign-in cancelled'))}
            className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-3 text-sm font-semibold hover:bg-[#1A5C45] transition inline-flex items-center gap-2"
          >
            <LogIn size={16} /> {copy.signInBtn}
          </button>
        </div>
      ) : loading ? (
        <div className="py-16 text-center text-sm text-[#8B7355] dark:text-[#D4B98A]">{copy.loadingOrders}</div>
      ) : orders.length === 0 ? (
        <div className="glass-card rounded-[24px] p-10 text-center mt-8 max-w-lg mx-auto">
          <div className="w-14 h-14 rounded-full bg-[#FFF8E8] dark:bg-[#133528] border border-[#C9A86A]/25 flex items-center justify-center mx-auto">
            <Package size={24} className="text-[#C9A86A]" />
          </div>
          <h2 className="font-display text-2xl font-medium mt-4 text-[#0F3D2E] dark:text-[#FFF8E7]">{copy.emptyTitle}</h2>
          <p className="text-sm text-[#8B7355] dark:text-[#D4B98A]/85 mt-2 leading-6">{copy.emptyDesc}</p>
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
          <div className="mt-6 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white/85 dark:bg-[#0D281E]/90 rounded-2xl border border-[#C9A86A]/20 p-3 sm:p-4">
            <div className="relative flex-1 min-w-0">
              <Search size={15} className="absolute start-3.5 top-1/2 -translate-y-1/2 text-[#8B7355] pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={copy.searchPlaceholder}
                aria-label={copy.searchPlaceholder}
                className="w-full bg-[#FFFBF0] dark:bg-[#081C14] border border-[#C9A86A]/25 rounded-full ps-9 pe-9 py-2 text-xs sm:text-sm text-[#0F3D2E] dark:text-[#FFF8E7] placeholder:text-[#8B7355]/70 dark:placeholder:text-[#D4B98A]/60 focus:outline-none focus:border-[#0F3D2E] dark:focus:border-[#C9A86A] transition"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  aria-label={copy.clearSearch}
                  className="absolute end-3 top-1/2 -translate-y-1/2 text-[#8B7355] hover:text-[#0F3D2E] dark:hover:text-[#FFF8E7] transition"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label className="inline-flex items-center gap-2 text-xs text-[#8B7355] dark:text-[#D4B98A] font-medium">
                <Filter size={13} className="text-[#C9A86A]" />
                <span>{copy.filterLabel}:</span>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value as OrderStatusFilter)}
                  aria-label={copy.filterLabel}
                  className="bg-[#FFFBF0] dark:bg-[#081C14] border border-[#C9A86A]/30 rounded-full px-3.5 py-2 text-xs font-semibold text-[#0F3D2E] dark:text-[#FFF8E7] focus:outline-none focus:border-[#0F3D2E] transition cursor-pointer"
                >
                  <option value="ALL">{copy.allStatuses}</option>
                  <option value="Processing">{copy.stageLabels.Processing}</option>
                  <option value="In Transit">{copy.stageLabels['In Transit']}</option>
                  <option value="Delivered">{copy.stageLabels.Delivered}</option>
                  <option value="Cancelled">{copy.stageLabels.Cancelled}</option>
                </select>
              </label>

              <span className="text-xs text-[#8B7355] dark:text-[#D4B98A]/85 tabular-nums whitespace-nowrap">
                {copy.showingCount(filteredOrders.length, orders.length)}
              </span>
            </div>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="glass-card rounded-[24px] p-10 text-center mt-6 max-w-lg mx-auto">
              <h2 className="font-display text-2xl font-medium text-[#0F3D2E] dark:text-[#FFF8E7]">{copy.noMatchTitle}</h2>
              <p className="text-sm text-[#8B7355] dark:text-[#D4B98A]/85 mt-2 leading-6">{copy.noMatchDesc}</p>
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
                const existingReview = reviewsByOrderId[order.id];

                return (
                  <article
                    key={order.id}
                    className="bg-white dark:bg-[#0E2B20] rounded-[20px] border border-[#C9A86A]/20 p-5 sm:p-6 shadow-sm"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#C9A86A]/15">
                      <div>
                        <div className="text-xs font-semibold tracking-wider text-[#8B7355] dark:text-[#D4B98A] tabular-nums">
                          #{order.id.slice(0, 12)} • {new Date(order.created_at).toLocaleDateString()}
                        </div>
                        <div className="text-sm font-semibold text-[#0F3D2E] dark:text-[#FFF8E7] mt-0.5">
                          {order.shipping_country} • {order.payment_method === 'promptpay' ? 'PromptPay QR' : 'Shopify Checkout'}
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full border ${st.cls}`}>
                          <StatusIcon size={13} /> {st.label}
                        </span>
                        <button
                          type="button"
                          onClick={() => openReviewModal(order)}
                          className={`rounded-full px-4 py-1.5 text-xs font-semibold inline-flex items-center gap-1.5 border transition ${
                            existingReview
                              ? 'bg-[#FFF8E8] dark:bg-[#14392B] text-[#0F3D2E] dark:text-[#E8C99A] border-[#C9A86A]/45 hover:bg-[#F5E6C8] dark:hover:bg-[#1B4A38]'
                              : 'bg-[#C9A86A] text-[#0F3D2E] border-[#C9A86A] hover:bg-[#E8C99A]'
                          }`}
                        >
                          {existingReview ? <Star size={13} fill="#C9A86A" className="text-[#C9A86A]" /> : <MessageSquarePlus size={13} />}
                          {existingReview ? copy.editReview : copy.leaveReview}
                        </button>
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
                      <div className="mt-4 rounded-2xl bg-[#FFFBF0] dark:bg-[#081C14] border border-[#C9A86A]/20 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                          <div className="flex items-center gap-2 font-semibold text-[#0F3D2E] dark:text-[#FFF8E7]">
                            <Truck size={14} className="text-[#C9A86A]" />
                            <span>{copy.shippingProgress}:</span>
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.span
                                key={tracking.currentStage}
                                initial={prefersReducedMotion ? false : { opacity: 0, y: -4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={prefersReducedMotion ? undefined : { opacity: 0, y: 4 }}
                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                className="text-emerald-700 dark:text-emerald-300 inline-block"
                              >
                                {copy.stageLabels[tracking.currentStage]}
                              </motion.span>
                            </AnimatePresence>
                          </div>
                          <div className="text-[11px] text-[#8B7355] dark:text-[#D4B98A] tabular-nums">
                            {tracking.carrier} • {tracking.trackingNumber}
                          </div>
                        </div>

                        {tracking.currentStage === 'Cancelled' ? (
                          <div className="mt-3 text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                            <XCircle size={14} /> {tracking.location} — {copy.dispatchHalted}
                          </div>
                        ) : (
                          <>
                            <div className="mt-3 h-1.5 w-full rounded-full bg-[#C9A86A]/20 overflow-hidden">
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
                                        ? 'bg-white dark:bg-[#123528] border-[#0F3D2E] dark:border-[#C9A86A] shadow-sm'
                                        : isDone
                                          ? 'bg-emerald-50/70 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-700/50'
                                          : 'bg-white/60 dark:bg-[#0D281E]/60 border-[#C9A86A]/15'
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
                                                : 'bg-[#FFF8E8] dark:bg-[#133528] text-[#8B7355] dark:text-[#D4B98A] border border-[#C9A86A]/25'
                                          }`}
                                        >
                                          <StepIcon size={12} />
                                        </span>
                                        <span className="text-xs font-semibold text-[#0F3D2E] dark:text-[#FFF8E7]">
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
                                            <CheckCircle2 size={14} className="text-emerald-600 dark:text-emerald-400" />
                                          </motion.span>
                                        ) : isCurrent ? (
                                          <motion.span
                                            key="active"
                                            initial={prefersReducedMotion ? false : { opacity: 0 }}
                                            animate={{ opacity: 1 }}
                                            exit={prefersReducedMotion ? undefined : { opacity: 0 }}
                                            className="shrink-0 text-[10px] font-semibold text-[#C9A86A]"
                                          >
                                            {copy.activeBadge}
                                          </motion.span>
                                        ) : null}
                                      </AnimatePresence>
                                    </div>
                                    <p className="text-[11px] text-[#8B7355] dark:text-[#D4B98A]/85 mt-1.5 leading-4">{step.detail}</p>
                                  </motion.div>
                                );
                              })}
                            </div>

                            <div className="mt-3 pt-2.5 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#8B7355] dark:text-[#D4B98A]">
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
                              <span className="font-medium text-[#0F3D2E] dark:text-[#FFF8E7]">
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
                          <div className="text-[#0F3D2E] dark:text-[#FFF8E7]">
                            <span className="font-medium">{item.title_en}</span>
                            <span className="text-xs text-[#8B7355] dark:text-[#D4B98A] ms-2">× {item.quantity}</span>
                          </div>
                          <span className="font-medium tabular-nums text-[#0F3D2E] dark:text-[#FFF8E7]">
                            {formatPrice(item.price_thb * item.quantity, currency)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {/* Customer review summary if submitted */}
                    {existingReview && (
                      <div className="mt-4 rounded-2xl bg-[#FFF8E8]/85 dark:bg-[#0A2219] border border-[#C9A86A]/30 p-3.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#8B7355] dark:text-[#D4B98A]">
                            {copy.yourReviewLabel}
                          </span>
                          <div className="flex items-center gap-0.5 text-[#C9A86A]" aria-label={`${existingReview.rating}/5`}>
                            {[1, 2, 3, 4, 5].map((star) => (
                              <Star
                                key={star}
                                size={13}
                                fill={star <= existingReview.rating ? '#C9A86A' : 'none'}
                              />
                            ))}
                          </div>
                        </div>
                        <p className="text-xs text-[#0F3D2E] dark:text-[#FFF8E7]/90 mt-1.5 leading-5">
                          “{existingReview.comment}”
                        </p>
                      </div>
                    )}

                    <div className="mt-4 pt-3 border-t border-[#C9A86A]/15 flex flex-wrap items-center justify-between gap-2 text-xs">
                      <span className="inline-flex items-center gap-1.5 text-emerald-700 dark:text-emerald-300 font-semibold">
                        <Leaf size={13} /> {copy.donation}: {formatPrice(order.donation_thb, currency)}
                      </span>
                      <span className="text-sm font-bold text-[#0F3D2E] dark:text-[#FFF8E7] tabular-nums">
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

      {/* Leave / Edit Review Modal */}
      {reviewTargetOrder && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="review-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
        >
          <div
            className="absolute inset-0 bg-[#071A13]/60 backdrop-blur-sm"
            onClick={closeReviewModal}
            aria-hidden="true"
          />
          <form
            onSubmit={handleReviewSubmit}
            className="relative w-full max-w-md liquid-glass rounded-[28px] p-6 shadow-2xl border border-[#C9A86A]/35 text-[#0F3D2E] dark:text-[#FFF8E7]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold tracking-[0.16em] text-[#C9A86A] uppercase">
                  #{reviewTargetOrder.id.slice(0, 12)}
                </p>
                <h2 id="review-modal-title" className="font-display text-2xl font-medium mt-0.5">
                  {copy.reviewModalTitle}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeReviewModal}
                aria-label={copy.cancelReview}
                className="w-8 h-8 rounded-full bg-white/80 dark:bg-[#133528] border border-[#C9A86A]/25 flex items-center justify-center hover:bg-white dark:hover:bg-[#1B4937] transition"
              >
                <X size={15} />
              </button>
            </div>

            <div className="mt-3 text-xs text-[#8B7355] dark:text-[#D4B98A] line-clamp-2">
              {reviewTargetOrder.items.map((i) => i.title_en).join(' • ')}
            </div>

            <div className="mt-5">
              <span className="block text-xs font-semibold mb-2">{copy.ratePurchase}</span>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5].map((star) => {
                  const activeStar = (reviewHoverRating ?? reviewRating) >= star;
                  return (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewRating(star)}
                      onMouseEnter={() => setReviewHoverRating(star)}
                      onMouseLeave={() => setReviewHoverRating(null)}
                      aria-label={`${star} / 5`}
                      className="p-1.5 rounded-full hover:scale-110 transition focus:outline-none"
                    >
                      <Star
                        size={26}
                        fill={activeStar ? '#C9A86A' : 'none'}
                        className={activeStar ? 'text-[#C9A86A]' : 'text-[#8B7355]/40 dark:text-[#D4B98A]/35'}
                      />
                    </button>
                  );
                })}
                <span className="ms-2 text-xs font-bold text-[#C9A86A] tabular-nums">
                  {reviewRating} / 5
                </span>
              </div>
            </div>

            <div className="mt-4">
              <label htmlFor="order-review-comment" className="block text-xs font-semibold mb-1.5">
                {copy.reviewCommentLabel}
              </label>
              <textarea
                id="order-review-comment"
                rows={4}
                required
                maxLength={1000}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder={copy.reviewPlaceholder}
                className="w-full bg-white/95 dark:bg-[#081C14] border border-[#C9A86A]/30 rounded-2xl p-3.5 text-sm text-[#0F3D2E] dark:text-[#FFF8E7] placeholder:text-[#8B7355]/65 dark:placeholder:text-[#D4B98A]/50 focus:outline-none focus:border-[#0F3D2E] dark:focus:border-[#C9A86A] resize-none"
              />
              <div className="text-right text-[10px] text-[#8B7355] dark:text-[#D4B98A]/75 mt-1 tabular-nums">
                {reviewComment.length} / 1000
              </div>
            </div>

            <div className="mt-5 flex items-center gap-2.5">
              <button
                type="button"
                onClick={closeReviewModal}
                disabled={savingReview}
                className="px-5 py-2.5 rounded-full bg-white dark:bg-[#133528] border border-[#C9A86A]/30 text-xs font-semibold hover:bg-[#FFF8E8] dark:hover:bg-[#1B4A38] transition"
              >
                {copy.cancelReview}
              </button>
              <button
                type="submit"
                disabled={savingReview || !reviewComment.trim()}
                className="flex-1 bg-[#0F3D2E] text-white hover:bg-[#1A5C45] disabled:opacity-50 rounded-full py-2.5 px-5 text-xs font-semibold shadow-md transition"
              >
                {savingReview
                  ? copy.savingReview
                  : reviewsByOrderId[reviewTargetOrder.id]
                    ? copy.updateReview
                    : copy.submitReview}
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
