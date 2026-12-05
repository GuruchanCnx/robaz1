import { useCallback, useEffect, useState, useRef } from 'react'
import { formatPrice, currencies, type CurrencyCode } from './lib/currencies'
import {
  translations,
  SUPPORTED_LANGUAGES,
  detectBrowserLanguage,
  getLanguageMeta,
  isSupportedLang,
  type Lang,
  type CategorySlug,
} from './lib/i18n'
import { generateReceiptPDF } from './lib/pdf'
import { ShoppingBag, X, Search, Globe, Sparkles, Heart, Star, Award, Leaf, ChevronRight, Menu, Plus, Minus, CreditCard, QrCode, ShieldCheck, Truck, RotateCcw, BookOpen, Trophy, Target, Eye, ArrowUpRight, MapPin, Clock, Users, TrendingUp, Zap, Gift, ChevronDown, Check, Info, Settings, LogIn, Receipt, Columns2, LayoutGrid } from 'lucide-react'
import AdminDashboard from './components/AdminDashboard'
import WishlistSection from './components/WishlistSection'
import ConciergeChat from './components/ConciergeChat'
import MyOrdersSection from './components/MyOrdersSection'
import LegalInfoSection, { type LegalTab } from './components/LegalInfoSection'
import OneHandNavBar from './components/OneHandNavBar'
import SafeRichText from './components/SafeRichText'
import { stripHtml } from './lib/sanitizeHtml'
import { FALLBACK_LEOPARD_IMAGE, LEOPARD_STUDIO_IMAGES, resolveProductImage } from './lib/productAssets'
import { getLocalizedProductCopy } from './lib/productTranslations'
import { getStorefrontStrings } from './lib/storefrontLocale'
import { useFirebase } from './components/FirebaseProvider'
import {
  createOrderWithImpactInFirestore,
  DEFAULT_CATEGORIES,
  DEFAULT_KIDS_BADGES,
  DEFAULT_KIDS_MISSIONS,
  DEFAULT_KIDS_QUIZZES,
  DEFAULT_PRODUCTS,
  fetchCategoriesFromFirestore,
  fetchImpactFromFirestore,
  fetchKidsSafariFromFirestore,
  fetchProductsFromFirestore,
  subscribeToNewsletterInFirestore,
  type CategoryRecord,
  type ImpactStats,
  type KidsBadgeRecord,
  type KidsMissionRecord,
  type KidsQuizRecord,
  type OrderRecord,
  type ProductRecord,
} from './lib/firestoreService'

// Types
type Product = ProductRecord

type CartItem = Product & { quantity: number }
type View = 'home' | 'marketplace' | 'product' | 'wishlist' | 'orders' | 'impact' | 'kids' | 'about' | 'legal' | 'admin'

interface PromptPayResponse {
  qrPayload: string
  qrDataUrl?: string
  promptPayId: string
  amount: number
  currency: string
  expiresAt: string
  instructions: string
}

interface KidsProgressState {
  score: number
  answeredQuizIds: string[]
  completedMissionIds: string[]
}

const WISHLIST_IDS_KEY = 'rosette_wishlist_ids_v1'
const WISHLIST_ITEMS_KEY = 'rosette_wishlist_items_v1'
const CONCIERGE_OPEN_KEY = 'rosette_concierge_open_v1'
const CART_STORAGE_KEY = 'rosette_cart_v1'
const KIDS_PROGRESS_KEY = 'rosette_kids_progress_v1'
const LANG_STORAGE_KEY = 'rosette_lang'
const FALLBACK_IMAGE = FALLBACK_LEOPARD_IMAGE

const CATEGORY_SLUGS: readonly CategorySlug[] = [
  'all',
  'apparel',
  'bags',
  'shoes',
  'home',
  'kids',
  'accessories',
  'vintage',
]

function isCategorySlug(value: string): value is CategorySlug {
  return (CATEGORY_SLUGS as readonly string[]).includes(value)
}

const DEFAULT_IMPACT_BY_DATE: ImpactStats['byDate'] = [
  { date: '2026-11-20', amount: 1450 },
  { date: '2026-11-21', amount: 2100 },
  { date: '2026-11-22', amount: 1890 },
  { date: '2026-11-23', amount: 2740 },
  { date: '2026-11-24', amount: 1620 },
  { date: '2026-11-25', amount: 3180 },
  { date: '2026-11-26', amount: 2450 },
  { date: '2026-11-27', amount: 1960 },
  { date: '2026-11-28', amount: 2890 },
  { date: '2026-11-29', amount: 3420 },
  { date: '2026-11-30', amount: 2670 },
  { date: '2026-12-01', amount: 3120 },
  { date: '2026-12-02', amount: 2840 },
  { date: '2026-12-03', amount: 3560 },
]

const DEFAULT_IMPACT_BY_COUNTRY: ImpactStats['byCountry'] = [
  { country: 'Thailand', amount: 45200 },
  { country: 'France', amount: 32100 },
  { country: 'USA', amount: 28900 },
  { country: 'Singapore', amount: 18700 },
]

const DEFAULT_IMPACT_BY_CATEGORY: ImpactStats['byCategory'] = [
  { category: 'apparel', amount: 38900 },
  { category: 'bags', amount: 29800 },
  { category: 'shoes', amount: 18200 },
]

const DEFAULT_IMPACT_RECENT: ImpactStats['recent'] = [
  { id: 'sample-1', orderId: 'RB-842101', amount_thb: 890, country: 'Thailand', category: 'apparel', currency: 'THB', created_at: '2026-12-03T09:30:00.000Z' },
  { id: 'sample-2', orderId: 'RB-842102', amount_thb: 1010, country: 'France', category: 'bags', currency: 'EUR', created_at: '2026-12-03T07:15:00.000Z' },
  { id: 'sample-3', orderId: 'RB-842103', amount_thb: 1130, country: 'USA', category: 'shoes', currency: 'USD', created_at: '2026-12-02T22:40:00.000Z' },
  { id: 'sample-4', orderId: 'RB-842104', amount_thb: 1250, country: 'Thailand', category: 'home', currency: 'THB', created_at: '2026-12-02T18:10:00.000Z' },
  { id: 'sample-5', orderId: 'RB-842105', amount_thb: 1370, country: 'Singapore', category: 'accessories', currency: 'SGD', created_at: '2026-12-02T14:20:00.000Z' },
  { id: 'sample-6', orderId: 'RB-842106', amount_thb: 1490, country: 'France', category: 'vintage', currency: 'EUR', created_at: '2026-12-02T10:05:00.000Z' },
]

const CATEGORY_META: Record<string, { icon: string, color: string }> = {
  all: { icon: '◈', color: '#0F3D2E' },
  apparel: { icon: '✦', color: '#8B5A2B' },
  bags: { icon: '⬢', color: '#C9A86A' },
  shoes: { icon: '⬣', color: '#1A5C45' },
  home: { icon: '⬔', color: '#B8935F' },
  kids: { icon: '♡', color: '#E8A735' },
  accessories: { icon: '✧', color: '#0F3D2E' },
  vintage: { icon: '❋', color: '#6B4226' },
}

export default function App() {
  const { user, signIn } = useFirebase()
  const [lang, setLang] = useState<Lang>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY)
      if (saved && isSupportedLang(saved)) return saved
    } catch {
      // Ignore storage read failure
    }
    return detectBrowserLanguage()
  })
  const [currency, setCurrency] = useState<CurrencyCode>('THB')
  const [view, setView] = useState<View>('home')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState<Product[]>(() =>
    DEFAULT_PRODUCTS.map((p) => ({ ...p, created_at: '' }))
  )
  const [categories, setCategories] = useState<CategoryRecord[]>(DEFAULT_CATEGORIES)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      return Array.isArray(parsed) ? (parsed as CartItem[]) : []
    } catch {
      return []
    }
  })
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [activeImageIdx, setActiveImageIdx] = useState(0)
  const [duoMode, setDuoMode] = useState(false)
  const [duoProduct, setDuoProduct] = useState<Product | null>(null)
  const [duoImageIdx, setDuoImageIdx] = useState(0)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showCurrency, setShowCurrency] = useState(false)
  const [showLang, setShowLang] = useState(false)
  const [impact, setImpact] = useState<ImpactStats | null>(null)
  const [kidsQuizzes, setKidsQuizzes] = useState<KidsQuizRecord[]>(DEFAULT_KIDS_QUIZZES)
  const [kidsBadges, setKidsBadges] = useState<KidsBadgeRecord[]>(DEFAULT_KIDS_BADGES)
  const [kidsMissions, setKidsMissions] = useState<KidsMissionRecord[]>(DEFAULT_KIDS_MISSIONS)
  const [kidsProgress, setKidsProgress] = useState<KidsProgressState>(() => {
    try {
      const raw = localStorage.getItem(KIDS_PROGRESS_KEY)
      const parsed = raw ? (JSON.parse(raw) as Partial<KidsProgressState>) : {}
      return {
        score: typeof parsed.score === 'number' ? parsed.score : 0,
        answeredQuizIds: Array.isArray(parsed.answeredQuizIds) ? parsed.answeredQuizIds.filter((x): x is string => typeof x === 'string') : [],
        completedMissionIds: Array.isArray(parsed.completedMissionIds) ? parsed.completedMissionIds.filter((x): x is string => typeof x === 'string') : ['m1'],
      }
    } catch {
      return { score: 0, answeredQuizIds: [], completedMissionIds: ['m1'] }
    }
  })
  const [quizIdx, setQuizIdx] = useState(0)
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null)
  const [kidsTab, setKidsTab] = useState<'quiz' | 'badges' | 'missions'>('quiz')
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details' | 'payment' | 'success'>('cart')
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<OrderRecord | null>(null)
  const [shopifyCheckoutUrl, setShopifyCheckoutUrl] = useState<string | null>(null)
  const [emailOverride, setEmailOverride] = useState<string | null>(null)
  const effectiveCheckoutEmail = emailOverride ?? user?.email ?? ''
  const [country, setCountry] = useState('Thailand')
  const [showPromptPay, setShowPromptPay] = useState(false)
  const [promptPayData, setPromptPayData] = useState<PromptPayResponse | null>(null)
  const [toasts, setToasts] = useState<string[]>([])
  const [legalTab, setLegalTab] = useState<LegalTab>('shipping')
  const [newsletterEmail, setNewsletterEmail] = useState('')
  const [newsletterLoading, setNewsletterLoading] = useState(false)
  const [wishlistIds, setWishlistIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_IDS_KEY)
      const parsed = raw ? (JSON.parse(raw) as unknown) : []
      return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : []
    } catch {
      return []
    }
  })
  const [wishlistSnapshots, setWishlistSnapshots] = useState<Record<string, Product>>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_ITEMS_KEY)
      const parsed = raw ? (JSON.parse(raw) as unknown) : {}
      return parsed && typeof parsed === 'object' ? (parsed as Record<string, Product>) : {}
    } catch {
      return {}
    }
  })
  const [conciergeOpen, setConciergeOpen] = useState<boolean>(() => {
    try {
      return localStorage.getItem(CONCIERGE_OPEN_KEY) === 'true'
    } catch {
      return false
    }
  })
  const t = translations[lang]
  const ui = getStorefrontStrings(lang)

  const marketplaceRef = useRef<HTMLDivElement>(null)

  const toast = useCallback((msg: string) => {
    setToasts(prev => [...prev, msg])
    setTimeout(() => setToasts(prev => prev.slice(1)), 3000)
  }, [])

  const openProduct = (product: Product) => {
    setSelectedProduct(product)
    setActiveImageIdx(0)
    setView('product')
    window.scrollTo(0, 0)
  }

  const closeCartDrawer = () => {
    if (checkoutStep === 'success') {
      setCart([])
      setCheckoutStep('cart')
      setLastConfirmedOrder(null)
      setShopifyCheckoutUrl(null)
    }
    setCartOpen(false)
  }

  const loadStorefrontData = useCallback(async () => {
    try {
      const [prods, cats, imp, safari] = await Promise.all([
        fetchProductsFromFirestore(),
        fetchCategoriesFromFirestore(),
        fetchImpactFromFirestore(),
        fetchKidsSafariFromFirestore(),
      ])
      setProducts(prods)
      setCategories(cats)
      setImpact(imp)
      setKidsQuizzes(safari.quizzes)
      setKidsBadges(safari.badges)
      setKidsMissions(safari.missions)
    } catch {
      // Errors reported via handleFirestoreError
    }
  }, [])

  // Fetch data from Firestore
  useEffect(() => {
    let active = true
    const init = async () => {
      try {
        const [prods, cats, imp, safari] = await Promise.all([
          fetchProductsFromFirestore(),
          fetchCategoriesFromFirestore(),
          fetchImpactFromFirestore(),
          fetchKidsSafariFromFirestore(),
        ])
        if (!active) return
        setProducts(prods)
        setCategories(cats)
        setImpact(imp)
        setKidsQuizzes(safari.quizzes)
        setKidsBadges(safari.badges)
        setKidsMissions(safari.missions)
      } catch {
        // Errors reported via handleFirestoreError
      }
    }
    void init()
    return () => {
      active = false
    }
  }, [])

  // Persist language selection and apply document lang + RTL direction
  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, lang)
    } catch {
      // Ignore storage write failure
    }
    const meta = getLanguageMeta(lang)
    document.documentElement.lang = lang.toLowerCase()
    document.documentElement.dir = meta.dir
  }, [lang])

  // Sync Shopify storefront currency: when currency changes, re-render prices everywhere
  useEffect(() => {
    // Persist selection for checkout reconciliation
    localStorage.setItem('rosette_currency', currency)
  }, [currency])

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart))
    } catch {
      // Ignore storage write failure
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(KIDS_PROGRESS_KEY, JSON.stringify(kidsProgress))
    } catch {
      // Ignore storage write failure
    }
  }, [kidsProgress])

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_IDS_KEY, JSON.stringify(wishlistIds))
      localStorage.setItem(WISHLIST_ITEMS_KEY, JSON.stringify(wishlistSnapshots))
    } catch {
      // Ignore storage write failure
    }
  }, [wishlistIds, wishlistSnapshots])

  useEffect(() => {
    try {
      localStorage.setItem(CONCIERGE_OPEN_KEY, String(conciergeOpen))
    } catch {
      // Ignore storage write failure
    }
  }, [conciergeOpen])

  const titleFor = (p: Product) => getLocalizedProductCopy(p, lang).title
  const descFor = (p: Product) => getLocalizedProductCopy(p, lang).description

  const filtered = products.filter(p => {
    const matchCat = category === 'all' || p.category === category
    const q = search.trim().toLowerCase()
    if (!q) return matchCat
    const localized = getLocalizedProductCopy(p, lang)
    const matchSearch =
      localized.title.toLowerCase().includes(q) ||
      localized.description.toLowerCase().includes(q) ||
      p.title_en.toLowerCase().includes(q) ||
      p.title_th.toLowerCase().includes(q) ||
      p.title_fr.toLowerCase().includes(q) ||
      p.origin.toLowerCase().includes(q) ||
      p.category.toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  const addToBag = (p: Product) => {
    if (p.stock <= 0) {
      toast(t.product.soldOut)
      return
    }
    const existing = cart.find(i => i.id === p.id)
    if (existing && existing.quantity >= p.stock) {
      toast(ui.stockLimit(p.stock))
      setCartOpen(true)
      return
    }
    setCart(prev => {
      const ex = prev.find(i => i.id === p.id)
      if (ex) return prev.map(i => i.id === p.id ? { ...i, quantity: Math.min(p.stock, i.quantity + 1) } : i)
      return [...prev, { ...p, quantity: 1 }]
    })
    if (checkoutStep === 'success') {
      setCheckoutStep('cart')
    }
    setCartOpen(true)
    toast(ui.addedToBag(titleFor(p)))
  }

  const updateQty = (id: string, delta: number) => {
    const current = cart.find(i => i.id === id)
    if (!current) return
    const maxStock = current.stock > 0 ? current.stock : 99
    if (delta > 0 && current.quantity >= maxStock) {
      toast(ui.stockLimit(maxStock))
      return
    }
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.min(maxStock, Math.max(1, i.quantity + delta)) } : i))
  }
  const removeItem = (id: string) => setCart(prev => prev.filter(i => i.id !== id))

  const subtotalTHB = cart.reduce((s, i) => s + i.price_thb * i.quantity, 0)
  const donationTHB = Math.round(subtotalTHB * 0.03)
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  const isInWishlist = (productId: string) => wishlistIds.includes(productId)

  const toggleWishlist = (product: Product) => {
    const currentlySaved = wishlistIds.includes(product.id)
    const itemTitle = titleFor(product)
    if (currentlySaved) {
      setWishlistIds(prev => prev.filter(id => id !== product.id))
      setWishlistSnapshots(prev => {
        const next = { ...prev }
        delete next[product.id]
        return next
      })
      toast(`${itemTitle} — ${ui.saveToWishlist}`)
    } else {
      setWishlistIds(prev => (prev.includes(product.id) ? prev : [...prev, product.id]))
      setWishlistSnapshots(prev => ({ ...prev, [product.id]: product }))
      toast(`${itemTitle} — ${ui.savedToWishlist}`)
    }
  }

  const wishlistProducts: Product[] = wishlistIds
    .map(id => {
      const live = products.find(p => p.id === id)
      if (live) return live
      const snap = wishlistSnapshots[id]
      if (snap) return snap
      const fallback = DEFAULT_PRODUCTS.find(p => p.id === id)
      return fallback ? ({ ...fallback, created_at: '' } as Product) : null
    })
    .filter((p): p is Product => p !== null)

  const addAllWishlistToBag = () => {
    const available = wishlistProducts.filter(p => p.stock > 0)
    if (available.length === 0) return
    setCart(prev => {
      const next = [...prev]
      for (const item of available) {
        const idx = next.findIndex(c => c.id === item.id)
        if (idx >= 0) {
          next[idx] = { ...next[idx], quantity: Math.min(item.stock, next[idx].quantity + 1) }
        } else {
          next.push({ ...item, quantity: 1 })
        }
      }
      return next
    })
    setCartOpen(true)
    toast(ui.addedToBag(`${available.length} ${ui.piecesLabel}`))
  }

  const clearWishlist = () => {
    setWishlistIds([])
    setWishlistSnapshots({})
    toast(t.nav.wishlist)
  }

  const handleShopifyCheckout = async (paymentMethod: 'shopify' | 'promptpay' = 'shopify') => {
    if (cart.length === 0) {
      toast(t.cart.empty)
      return
    }
    let activeUser = user
    if (!activeUser) {
      try {
        await signIn()
        const { auth } = await import('./firebase')
        activeUser = auth.currentUser
      } catch {
        toast('Please sign in with Google to complete checkout')
        return
      }
    }
    if (!activeUser) {
      toast('Please sign in with Google to complete checkout')
      return
    }
    const effectiveEmail = (emailOverride ?? activeUser.email ?? '').trim()
    if (!effectiveEmail) { toast('Please enter email'); return }
    try {
      let nextCheckoutUrl: string | null = null
      if (paymentMethod === 'shopify') {
        try {
          const idToken = await activeUser.getIdToken()
          const shopifyRes = await fetch('/api/shopify', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${idToken}`,
            },
            body: JSON.stringify({
              items: cart.map(c => ({ title_en: c.title_en, quantity: c.quantity })),
              email: effectiveEmail,
              country,
            }),
          })
          const shopifyData = (await shopifyRes.json().catch(() => ({}))) as {
            configured?: boolean
            checkoutUrl?: string
            error?: string
          }
          if (shopifyData.configured && shopifyData.checkoutUrl) {
            nextCheckoutUrl = shopifyData.checkoutUrl
          } else if (shopifyData.configured && !shopifyRes.ok && shopifyData.error) {
            toast(shopifyData.error)
          }
        } catch {
          // Fall back to Firestore confirmation if Shopify proxy is unreachable
        }
      }

      const order = await createOrderWithImpactInFirestore(activeUser, {
        customer_email: effectiveEmail,
        items: cart.map(c => ({ title_en: c.title_en, quantity: c.quantity, price_thb: c.price_thb, category: c.category })),
        subtotal_thb: subtotalTHB,
        currency,
        shipping_country: country,
        payment_method: paymentMethod,
      })
      setShopifyCheckoutUrl(nextCheckoutUrl)
      setLastConfirmedOrder(order)
      setCheckoutStep('success')
      setCart([])
      void generateReceiptPDF(order, lang)
      fetchImpactFromFirestore().then(setImpact).catch(() => { })
      toast(
        nextCheckoutUrl
          ? 'Shopify checkout ready — complete payment via Shopify'
          : ui.orderConfirmedDesc
      )
    } catch {
      toast('Checkout failed - please try again')
    }
  }

  const handlePromptPay = async () => {
    if (subtotalTHB <= 0) {
      toast(t.cart.empty)
      return
    }
    try {
      const res = await fetch('/api/promptpay', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount: subtotalTHB, currency }),
      })
      if (!res.ok) {
        const errBody = (await res.json().catch(() => ({}))) as { error?: string }
        throw new Error(errBody.error || 'PromptPay error')
      }
      const data = (await res.json()) as PromptPayResponse
      setPromptPayData(data)
      setShowPromptPay(true)
    } catch (err) {
      toast(err instanceof Error ? err.message : 'Unable to generate PromptPay QR')
    }
  }

  const handleNewsletterSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    if (newsletterLoading) return
    const trimmed = newsletterEmail.trim()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      toast(ui.newsletterInvalid)
      return
    }
    setNewsletterLoading(true)
    try {
      await subscribeToNewsletterInFirestore(trimmed, lang, 'footer')
      setNewsletterEmail('')
      toast(ui.newsletterSuccess)
    } catch {
      toast(ui.newsletterError)
    } finally {
      setNewsletterLoading(false)
    }
  }

  const scrollToMarketplace = () => {
    setView('marketplace')
    setTimeout(() => marketplaceRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const activeQuizzes = kidsQuizzes.length > 0 ? kidsQuizzes : DEFAULT_KIDS_QUIZZES
  const currentQuiz = activeQuizzes[quizIdx % activeQuizzes.length]
  const explorerLevel = Math.min(5, Math.floor(kidsProgress.score / 50) + 1)

  const completeMission = (mission: KidsMissionRecord) => {
    if (kidsProgress.completedMissionIds.includes(mission.id)) return
    const ptsMatch = mission.reward.match(/(\d+)\s*pts/i)
    const bonus = ptsMatch ? Number(ptsMatch[1]) : 50
    setKidsProgress(prev => ({
      ...prev,
      score: prev.score + bonus,
      completedMissionIds: [...prev.completedMissionIds, mission.id],
    }))
    toast(`Mission completed! +${bonus} Explorer pts`)
  }

  const isBadgeEarned = (badge: KidsBadgeRecord): boolean => {
    if (badge.id === 'b1') return kidsProgress.answeredQuizIds.length >= 1
    if (badge.id === 'b2') return kidsProgress.score >= 100
    if (badge.id === 'b3') return kidsProgress.answeredQuizIds.length >= activeQuizzes.length
    if (badge.id === 'b4') return kidsProgress.completedMissionIds.length >= kidsMissions.length
    if (badge.id === 'b5') return kidsProgress.score >= 150
    if (badge.id === 'b6') return (impact?.totalOrders ?? 0) > 0 || kidsProgress.score >= 200
    return kidsProgress.score >= 100
  }

  const featuredSelection = products.filter(p => p.featured).slice(0, 4)
  const displayFeatured = featuredSelection.length > 0 ? featuredSelection : products.slice(0, 4)

  return (
    <div className="min-h-screen bg-[#FFFBF0] text-[#0F3D2E] selection:bg-[#C9A86A]/30 pb-28">
      {/* SEO Meta injected via head */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');`}</style>

      {/* Top announcement bar */}
      <div className="leopard-gradient text-[#FFF8E7] text-[11px] tracking-[0.18em] font-medium text-center py-2.5 px-4 flex items-center justify-center gap-3">
        <span className="hidden sm:inline opacity-80">✦</span>
        <span>{ui.announcement}</span>
        <span className="hidden sm:inline opacity-80">✦</span>
      </div>

      {/* iOS 27 Liquid Glass Navigation */}
      <header className="sticky top-0 z-40 liquid-glass border-b border-[#C9A86A]/20">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-[68px] gap-4">
            {/* Logo */}
            <button onClick={() => setView('home')} className="flex items-center gap-3 shrink-0 focus:outline-none" aria-label="Rosette Bazaar Home">
              <img src="/images/logo.png" alt="Rosette Bazaar" className="h-11 w-11 rounded-full object-cover border border-[#C9A86A]/30 shadow-sm" />
              <div className="text-left hidden sm:block">
                <div className="font-display font-semibold tracking-[0.14em] text-[13px] leading-none text-[#0F3D2E]">ROSETTE BAZAAR</div>
                <div className="text-[9px] tracking-[0.2em] text-[#8B7355] font-medium">BANGKOK — PARIS</div>
              </div>
            </button>

            {/* Desktop Nav */}
            <nav className="hidden lg:flex items-center gap-1 bg-white/65 backdrop-blur-xl rounded-full p-1 border border-white/70 shadow-sm" aria-label="Main">
              {[
                { id: 'marketplace', label: t.nav.marketplace },
                { id: 'impact', label: t.nav.impact },
                { id: 'kids', label: t.nav.kids },
                { id: 'orders', label: t.nav.orders },
                { id: 'about', label: t.nav.about },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as View)}
                  className={`liquid-pill px-4 py-2 rounded-full text-[13px] font-medium tracking-wide transition-all whitespace-nowrap ${view === item.id ? 'bg-[#0F3D2E] text-white shadow-md' : 'text-[#0F3D2E]/70 hover:text-[#0F3D2E] hover:bg-white'}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Language Selector (12 Global Languages + Auto-Detect + RTL) */}
              <div className="relative">
                <button onClick={() => setShowLang(!showLang)} className="liquid-pill flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-white/90 border border-[#C9A86A]/25 text-xs font-semibold tracking-widest hover:bg-white transition" aria-label="Select language" aria-expanded={showLang}>
                  <Globe size={14} className="text-[#C9A86A]" /> {lang} <ChevronDown size={12} className={`transition ${showLang ? 'rotate-180' : ''}`} />
                </button>
                {showLang && (
                  <div className="absolute right-0 mt-2 w-[310px] sm:w-[340px] liquid-glass rounded-2xl p-2.5 shadow-2xl z-50 max-h-[420px] overflow-auto">
                    <div className="flex items-center justify-between px-2 py-1.5 mb-1 border-b border-[#C9A86A]/15">
                      <span className="text-[10px] tracking-[0.14em] text-[#8B7355] font-semibold uppercase">12 Languages • Auto-Translate</span>
                      <button
                        type="button"
                        onClick={() => {
                          const detected = detectBrowserLanguage()
                          setLang(detected)
                          setShowLang(false)
                          toast(`${ui.autoDetect}: ${getLanguageMeta(detected).nativeName}`)
                        }}
                        className="text-[10px] font-bold text-[#0F3D2E] bg-[#FFF8E8] border border-[#C9A86A]/35 rounded-full px-2.5 py-1 hover:bg-[#C9A86A]/25 transition"
                      >
                        {ui.autoDetect}
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-1">
                      {SUPPORTED_LANGUAGES.map(l => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => { setLang(l.code); setShowLang(false) }}
                          className={`text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between gap-1 transition ${
                            lang === l.code ? 'bg-[#0F3D2E] text-white shadow-sm' : 'hover:bg-white/80 text-[#0F3D2E]'
                          }`}
                        >
                          <div className="min-w-0">
                            <div className="font-semibold truncate">{l.nativeName}</div>
                            <div className={`text-[10px] truncate ${lang === l.code ? 'text-white/75' : 'text-[#8B7355]'}`}>
                              {l.code} • {l.region}
                            </div>
                          </div>
                          {lang === l.code && <Check size={13} className="text-[#C9A86A] shrink-0" />}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Currency - Shopify synced */}
              <div className="relative hidden sm:block">
                <button onClick={() => setShowCurrency(!showCurrency)} className="liquid-pill flex items-center gap-1.5 px-3 py-2 rounded-full bg-white/90 border border-[#C9A86A]/25 text-xs font-semibold hover:bg-white transition" aria-label="Select currency" aria-expanded={showCurrency}>
                  {currencies[currency].symbol} {currency} <ChevronDown size={12} className={`transition ${showCurrency ? 'rotate-180' : ''}`} />
                </button>
                {showCurrency && (
                  <div className="absolute right-0 mt-2 w-[280px] liquid-glass rounded-2xl p-2 shadow-xl z-50 max-h-[360px] overflow-auto">
                    <div className="text-[10px] tracking-[0.16em] text-[#8B7355] px-3 py-2 font-semibold">SHOPIFY STOREFRONT CURRENCY • SYNCED TO CHECKOUT</div>
                    <div className="grid grid-cols-2 gap-1">
                      {(Object.keys(currencies) as CurrencyCode[]).map(code => (
                        <button key={code} onClick={() => { setCurrency(code); setShowCurrency(false); toast(`Currency → ${code} • Checkout will charge in ${code}`) }} className={`text-left px-3 py-2.5 rounded-xl text-xs flex flex-col ${currency === code ? 'bg-[#0F3D2E] text-white' : 'hover:bg-white/80 border border-transparent hover:border-[#C9A86A]/20'}`}>
                          <span className="font-bold">{currencies[code].symbol} {code}</span>
                          <span className={`text-[10px] ${currency === code ? 'text-white/70' : 'text-[#8B7355]'}`}>{currencies[code].name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-white/90 border border-[#C9A86A]/25 rounded-full px-3 py-2 focus-within:border-[#C9A86A] focus-within:ring-2 focus-within:ring-[#C9A86A]/20 transition">
                <Search size={14} className="text-[#8B7355]" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder={ui.searchPlaceholder} className="bg-transparent outline-none text-xs w-28 lg:w-36 placeholder:text-[#8B7355]/60" aria-label="Search products" />
              </div>

              {/* Admin */}
              <button onClick={() => setView('admin')} className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold transition whitespace-nowrap shrink-0 ${view==='admin' ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white border-[#C9A86A]/20 hover:bg-[#FFFBF0]'}`} aria-label="Admin dashboard">
                <Settings size={14} className={view==='admin' ? 'text-white' : 'text-[#C9A86A]'} /> Admin
              </button>
              {/* Wishlist */}
              <button
                type="button"
                onClick={() => setView('wishlist')}
                aria-label={`${t.nav.wishlist}, ${wishlistIds.length} items`}
                aria-pressed={view === 'wishlist'}
                className={`relative flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold transition whitespace-nowrap shrink-0 ${
                  view === 'wishlist'
                    ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-md'
                    : 'bg-white text-[#0F3D2E] border-[#C9A86A]/25 hover:bg-[#FFFBF0]'
                }`}
              >
                <Heart
                  size={14}
                  fill={wishlistIds.length > 0 ? '#C9A86A' : 'none'}
                  className={view === 'wishlist' ? 'text-[#C9A86A]' : wishlistIds.length > 0 ? 'text-[#C9A86A]' : 'text-[#0F3D2E]'}
                />
                <span className="hidden sm:inline">{t.nav.wishlist}</span>
                {wishlistIds.length > 0 && (
                  <span className="bg-[#C9A86A] text-[#0F3D2E] text-[10px] font-bold min-w-[18px] h-[18px] px-1 rounded-full flex items-center justify-center tabular-nums">
                    {wishlistIds.length}
                  </span>
                )}
              </button>
              {/* Bag */}
              <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 bg-[#0F3D2E] text-white rounded-full pl-3 pr-1 py-1 hover:bg-[#143D2F] transition shadow-md whitespace-nowrap shrink-0" aria-label={`Shopping bag, ${cartCount} items`}>
                <span className="text-xs font-semibold tracking-wide hidden sm:inline">{t.nav.bag}</span>
                <span className="bg-[#C9A86A] text-[#0F3D2E] rounded-full w-7 h-7 flex items-center justify-center relative">
                  <ShoppingBag size={14} />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-white text-[#0F3D2E] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#C9A86A] tabular-nums">{cartCount}</span>}
                </span>
              </button>

              <button onClick={() => setMobileMenu(!mobileMenu)} className="lg:hidden p-2 rounded-full bg-white border border-[#C9A86A]/20" aria-label="Menu" aria-expanded={mobileMenu}>
                {mobileMenu ? <X size={18} /> : <Menu size={18} />}
              </button>
            </div>
          </div>

          {/* Mobile menu */}
          {mobileMenu && (
            <div className="lg:hidden pb-4 space-y-3">
              <div className="flex gap-2">
                <div className="flex-1 flex items-center gap-2 bg-white border border-[#C9A86A]/20 rounded-full px-3 py-2">
                  <Search size={14} className="text-[#8B7355]" />
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search..." className="bg-transparent outline-none text-sm w-full" />
                </div>
                <div className="relative">
                  <button onClick={() => setShowCurrency(!showCurrency)} className="px-3 py-2 rounded-full bg-white border border-[#C9A86A]/20 text-xs font-bold h-full">{currency}</button>
                  {showCurrency && (
                    <div className="absolute right-0 mt-2 w-48 glass-card rounded-2xl p-2 shadow-xl z-50 grid grid-cols-2 gap-1">
                      {(Object.keys(currencies) as CurrencyCode[]).map(code => (
                        <button key={code} onClick={() => { setCurrency(code); setShowCurrency(false) }} className={`px-2 py-2 rounded-xl text-xs font-bold ${currency === code ? 'bg-[#0F3D2E] text-white' : 'bg-white'}`}>{code}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'marketplace', label: t.nav.marketplace },
                  { id: 'wishlist', label: `${t.nav.wishlist} (${wishlistIds.length})` },
                  { id: 'orders', label: t.nav.orders },
                  { id: 'impact', label: t.nav.impact },
                  { id: 'kids', label: t.nav.kids },
                  { id: 'about', label: t.nav.about },
                  { id: 'admin', label: 'Admin' },
                ].map(item => (
                  <button key={item.id} onClick={() => { setView(item.id as View); setMobileMenu(false) }} className={`px-4 py-3 rounded-2xl text-sm font-medium border ${view === item.id ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white border-[#C9A86A]/20'}`}>{item.label}</button>
                ))}
              </div>
            </div>
          )}
        </div>
      </header>

      {/* Sticky Category Bar - iOS 27 Liquid Glass */}
      <div className="sticky top-[68px] z-30 liquid-glass border-b border-[#C9A86A]/15">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-3 overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <span className="hidden sm:flex items-center gap-2 text-[10px] tracking-[0.16em] font-semibold text-[#8B7355] shrink-0 pr-2 border-r border-[#C9A86A]/20 mr-1">
              <Sparkles size={12} className="text-[#C9A86A]" /> ATELIERS
            </span>
            {(categories.length
              ? categories
              : CATEGORY_SLUGS.map((slug, idx) => ({
                  id: `fallback-${slug}`,
                  slug,
                  label_en: t.categories[slug],
                  sort_order: idx,
                }))
            ).map((c: CategoryRecord) => {
              const slug = c.slug || 'all'
              const localizedLabel = isCategorySlug(slug) ? t.categories[slug] : c.label_en
              const label = lang === 'EN' ? (c.label_en || localizedLabel) : localizedLabel
              const meta = CATEGORY_META[slug] || CATEGORY_META.all
              const active = category === slug
              return (
                <button
                  key={slug}
                  onClick={() => { setCategory(slug); setView('marketplace') }}
                  className={`liquid-pill shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide border transition-all ${active ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-md' : 'bg-white/90 text-[#0F3D2E] border-[#C9A86A]/20 hover:border-[#C9A86A] hover:bg-white'}`}
                  aria-pressed={active}
                  aria-label={`Filter by ${label}`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${active ? 'bg-white/15 text-white' : 'bg-[#FFFBF0] border border-[#C9A86A]/20'}`}>{meta.icon}</span>
                  {label}
                </button>
              )
            })}
            <span className="ml-auto hidden md:flex items-center gap-2 text-[11px] text-[#8B7355] shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> {filtered.length} {ui.piecesLabel} • {ui.freeShipping}
            </span>
          </div>
        </div>
      </div>

      {/* HOME */}
      {view === 'home' && (
        <>
          {/* Hero */}
          <section className="relative overflow-hidden">
            <div className="absolute inset-0 leopard-gradient" />
            <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A86A' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
            {/* Liquid glass orbs */}
            <div className="absolute -top-24 -right-24 w-[520px] h-[520px] bg-[#C9A86A]/20 rounded-full blur-[80px]" />
            <div className="absolute -bottom-32 -left-32 w-[600px] h-[600px] bg-[#1A5C45]/30 rounded-full blur-[90px]" />

            <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 lg:py-20">
              <div className="grid lg:grid-cols-[1.1fr_0.9fr] gap-8 lg:gap-12 items-center">
                <div className="text-[#FFF8E7]">
                  <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5 text-[10px] tracking-[0.16em] font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#C9A86A] animate-pulse" /> {t.hero.eyebrow}
                  </div>
                  <h1 className="font-display font-light text-[42px] sm:text-[56px] lg:text-[68px] leading-[0.9] mt-6">
                    {t.hero.title}<br />
                    <span className="font-serif-display italic font-normal text-[#C9A86A]">{t.hero.titleAccent}</span>
                  </h1>
                  <p className="text-white/80 text-[15px] leading-7 mt-5 max-w-[560px] font-light">
                    {t.hero.subtitle}
                  </p>
                  <div className="flex flex-wrap gap-3 mt-8">
                    <button onClick={scrollToMarketplace} className="bg-[#C9A86A] text-[#0F3D2E] px-7 py-3.5 rounded-full font-semibold text-sm tracking-wide hover:bg-[#E8C99A] transition shadow-lg flex items-center gap-2">
                      {t.hero.cta} <ArrowUpRight size={16} />
                    </button>
                    <button onClick={() => setView('impact')} className="bg-white/10 backdrop-blur-md border border-white/20 text-white px-7 py-3.5 rounded-full font-medium text-sm hover:bg-white/15 transition">
                      {t.hero.cta2}
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-6 mt-10 max-w-[520px] border-t border-white/10 pt-8">
                    {[
                      { v: '47', l: t.hero.stats[0] },
                      { v: '18', l: t.hero.stats[1] },
                      { v: '1,240+', l: t.hero.stats[2] },
                    ].map(s => (
                      <div key={s.l}>
                        <div className="font-display text-3xl font-light text-[#C9A86A]">{s.v}</div>
                        <div className="text-[10px] tracking-[0.16em] text-white/60 font-medium mt-1">{s.l}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Hero visual - iOS 27 Liquid Glass card */}
                <div className="relative">
                  <div className="liquid-glass rounded-[32px] p-3 shadow-2xl">
                    <div className="bg-[#FFFBF0] rounded-[24px] overflow-hidden">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img src={LEOPARD_STUDIO_IMAGES.apparel} alt="Jaipur Leopard Silk Trench Coat" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/40 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 liquid-glass rounded-2xl p-3 flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <img src="/images/logo.png" alt="" className="w-10 h-10 rounded-full object-cover border-2 border-white" />
                            <div>
                              <div className="text-xs font-bold text-[#0F3D2E]">Atelier Bangkok</div>
                              <div className="text-[10px] text-[#8B7355]">Verified • Since 2019</div>
                            </div>
                          </div>
                          <span className="bg-[#0F3D2E] text-white text-[10px] px-3 py-1.5 rounded-full font-semibold">LIVE</span>
                        </div>
                      </div>
                      <div className="p-5">
                        <div className="flex items-center gap-2 text-[10px] tracking-[0.14em] text-[#C9A86A] font-semibold">
                          <Star size={12} fill="#C9A86A" /> EDITOR'S PICK • NEW SEASON
                        </div>
                        <h3 className="font-display text-xl font-medium mt-2">{products[0] ? titleFor(products[0]) : 'The Jaipur Leopard Coat'}</h3>
                        <p className="text-xs text-[#8B7355] mt-1 leading-5">Hand-block printed mulberry silk • Natural dyes • 38 curated leopard pieces</p>
                        <div className="flex items-center justify-between mt-4">
                          <span className="font-semibold text-[#0F3D2E]">{formatPrice(8900, currency)}</span>
                          <button onClick={scrollToMarketplace} className="liquid-pill bg-[#0F3D2E] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#1A5C45] transition">{t.hero.cta}</button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Floating badges */}
                  <div className="absolute -top-2 -right-2 liquid-glass rounded-2xl shadow-xl px-4 py-3 hidden sm:flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center"><Leaf size={16} className="text-emerald-700" /></div>
                    <div><div className="text-xs font-bold">3% Donated</div><div className="text-[10px] text-[#8B7355]">Every purchase</div></div>
                  </div>
                  <div className="absolute -bottom-4 -left-4 liquid-glass-dark text-white rounded-2xl shadow-xl px-4 py-3 hidden sm:flex items-center gap-3">
                    <QrCode size={18} className="text-[#C9A86A]" />
                    <div><div className="text-xs font-semibold">PromptPay QR</div><div className="text-[10px] text-white/70">Instant Thai payment</div></div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Featured strip */}
          <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-medium flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center text-sm">✦</span>
                {ui.maisonSelection}
              </h2>
              <button onClick={scrollToMarketplace} className="text-xs font-semibold tracking-[0.14em] text-[#0F3D2E] flex items-center gap-1 hover:gap-2 transition-all">
                {ui.viewAll} <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {displayFeatured.map(p => {
                const saved = isInWishlist(p.id)
                return (
                  <div key={p.id} className="group">
                    <div className="relative aspect-[4/5] rounded-[20px] overflow-hidden bg-[#FFF8E8] border border-[#C9A86A]/15">
                      <button
                        type="button"
                        onClick={() => openProduct(p)}
                        className="block w-full h-full text-left"
                        aria-label={`View ${titleFor(p)}`}
                      >
                        <img
                          src={resolveProductImage(p.image, p.category)}
                          alt={titleFor(p)}
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                          className="w-full h-full object-cover group-hover:scale-105 transition duration-700"
                          loading="lazy"
                        />
                      </button>
                      {p.badge && <span className="absolute top-3 left-3 bg-[#C9A86A] text-[#0F3D2E] text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full pointer-events-none">{p.badge}</span>}
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p)}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${titleFor(p)} from wishlist` : `Save ${titleFor(p)} to wishlist`}
                        className={`absolute top-3 right-3 z-10 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition ${
                          saved
                            ? 'bg-[#0F3D2E] text-[#C9A86A] border border-[#C9A86A]/40'
                            : 'bg-white/95 text-[#0F3D2E] border border-[#C9A86A]/25 hover:bg-white'
                        }`}
                      >
                        <Heart size={16} fill={saved ? '#C9A86A' : 'none'} className={saved ? 'text-[#C9A86A]' : 'text-[#0F3D2E]'} />
                      </button>
                      <button
                        type="button"
                        onClick={() => addToBag(p)}
                        disabled={p.stock === 0}
                        className="absolute bottom-3 right-3 z-10 w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#0F3D2E] hover:text-white transition opacity-0 group-hover:opacity-100 focus:opacity-100 disabled:opacity-40"
                        aria-label={`Add ${titleFor(p)} to bag`}
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => openProduct(p)}
                      className="pt-3 text-left w-full"
                    >
                      <div className="text-[10px] tracking-[0.14em] text-[#8B7355] font-medium">{p.origin}</div>
                      <div className="text-sm font-medium leading-tight mt-1 line-clamp-1">{titleFor(p)}</div>
                      <div className="text-sm font-semibold mt-1 tabular-nums">{formatPrice(p.price_thb, currency)}</div>
                    </button>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Impact teaser */}
          <section className="bg-[#0F3D2E] text-[#FFF8E7] relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A86A' fill-opacity='0.3'%3E%3Ccircle cx='20' cy='20' r='1.5'/%3E%3C/g%3E%3C/svg%3E")` }} />
            <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-3 gap-8">
              {[
                { icon: Heart, title: ui.protectLeopardsTitle, desc: ui.protectLeopardsDesc },
                { icon: Users, title: ui.supportArtisansTitle, desc: ui.supportArtisansDesc },
                { icon: Leaf, title: ui.restoreHabitatTitle, desc: ui.restoreHabitatDesc },
              ].map(card => (
                <div key={card.title} className="liquid-glass-dark rounded-[22px] p-6">
                  <card.icon className="text-[#C9A86A]" size={22} />
                  <h3 className="font-display text-lg font-medium mt-3">{card.title}</h3>
                  <p className="text-sm text-white/70 mt-2 leading-6">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* MARKETPLACE (Supports Grid + Apple DUO Adaptive Split-Pane Inspector) */}
      {(view === 'marketplace' || view === 'home') && (() => {
        const displayedProducts = view === 'home' ? filtered.slice(0, 8) : filtered
        const activeDuo = duoProduct && filtered.some(x => x.id === duoProduct.id)
          ? duoProduct
          : displayedProducts[0] || null
        const duoGallery = activeDuo
          ? (activeDuo.images && activeDuo.images.length > 0 ? activeDuo.images : [activeDuo.image]).map(img => resolveProductImage(img, activeDuo.category))
          : []
        const activeDuoImg = activeDuo ? (duoGallery[duoImageIdx] || resolveProductImage(activeDuo.image, activeDuo.category)) : FALLBACK_IMAGE

        return (
        <section ref={marketplaceRef} className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {view === 'marketplace' && (
            <div className="mb-6">
              <h1 className="font-display text-3xl font-medium">{t.nav.marketplace}</h1>
              <p className="text-sm text-[#8B7355] mt-1">{filtered.length} {ui.atelierPieces} • {ui.currencySynced}</p>
            </div>
          )}
          {view === 'home' && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-medium">{ui.fullBazaar}</h2>
              <button onClick={() => setView('marketplace')} className="hidden sm:flex items-center gap-2 text-xs font-semibold tracking-widest border border-[#C9A86A]/30 rounded-full px-4 py-2 hover:bg-white transition">
                {ui.browseAll} <ChevronRight size={14} />
              </button>
            </div>
          )}

          {/* Filters + Apple DUO Toggle row */}
          <div className="flex flex-wrap items-center gap-3 mb-6">
            <div className="flex items-center gap-2 text-xs text-[#8B7355]">
              <span className="hidden sm:inline font-medium tracking-wide">FILTER:</span>
              <select value={category} onChange={e => setCategory(e.target.value)} className="bg-white border border-[#C9A86A]/20 rounded-full px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#C9A86A]/30" aria-label="Filter by category">
                <option value="all">{t.categories.all}</option>
                <option value="apparel">{t.categories.apparel}</option>
                <option value="bags">{t.categories.bags}</option>
                <option value="shoes">{t.categories.shoes}</option>
                <option value="home">{t.categories.home}</option>
                <option value="kids">{t.categories.kids}</option>
                <option value="accessories">{t.categories.accessories}</option>
                <option value="vintage">{t.categories.vintage}</option>
              </select>
            </div>

            {/* Apple DUO Split-Pane Layout Switcher */}
            <button
              type="button"
              onClick={() => {
                const next = !duoMode
                setDuoMode(next)
                if (next && !duoProduct && displayedProducts.length > 0) {
                  setDuoProduct(displayedProducts[0])
                  setDuoImageIdx(0)
                }
                if (next) toast(ui.duoActiveToast)
              }}
              aria-pressed={duoMode}
              className={`liquid-pill hidden lg:inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold border transition ${
                duoMode
                  ? 'bg-[#0F3D2E] text-[#C9A86A] border-[#0F3D2E] shadow-md'
                  : 'bg-white text-[#0F3D2E] border-[#C9A86A]/30 hover:bg-[#FFF8E8]'
              }`}
            >
              {duoMode ? <Columns2 size={14} /> : <LayoutGrid size={14} />}
              <span>{duoMode ? t.nav.duoOn : t.nav.duoOff}</span>
            </button>

            <div className="ml-auto flex items-center gap-2 text-[11px] text-[#8B7355] liquid-glass rounded-full px-3.5 py-2">
              <span className="w-2 h-2 rounded-full bg-[#C9A86A] animate-pulse" />
              {ui.currencyLabel}: <span className="font-bold text-[#0F3D2E]">{currency} • {currencies[currency].symbol}</span> • Shopify Synced ✓
            </div>
          </div>

          <div className={duoMode && activeDuo ? 'grid grid-cols-1 lg:grid-cols-12 gap-6 items-start' : ''}>
            {/* Product Grid */}
            <div className={duoMode && activeDuo ? 'lg:col-span-7 grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-5' : 'grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5'}>
              {displayedProducts.map(p => {
                const saved = isInWishlist(p.id)
                const isInspected = duoMode && activeDuo?.id === p.id
                return (
                  <article key={p.id} className={`group glass-card rounded-[22px] overflow-hidden hover:border-[#C9A86A]/45 hover:shadow-xl hover:shadow-[#0F3D2E]/5 transition-all duration-300 flex flex-col ${isInspected ? 'ring-2 ring-[#0F3D2E] border-[#0F3D2E]' : ''}`}>
                    <div className="relative aspect-[4/5] overflow-hidden bg-[#FFF8E8]">
                      <button
                        type="button"
                        onClick={() => {
                          if (duoMode) {
                            setDuoProduct(p)
                            setDuoImageIdx(0)
                          } else {
                            openProduct(p)
                          }
                        }}
                        className="block w-full h-full text-left"
                        aria-label={`View ${titleFor(p)}`}
                      >
                        <img
                          src={resolveProductImage(p.image, p.category)}
                          alt={titleFor(p)}
                          onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                          className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-700"
                          loading="lazy"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                        {p.badge && <span className="absolute top-3 left-3 bg-[#0F3D2E] text-[#C9A86A] text-[10px] font-bold tracking-[0.12em] px-2.5 py-1 rounded-full">{p.badge}</span>}
                        {p.stock < 5 && p.stock > 0 && <span className="absolute bottom-3 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">{ui.onlyLeft(p.stock)}</span>}
                        {p.stock === 0 && <span className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center text-xs font-bold tracking-widest">{t.product.soldOut}</span>}
                        <span className="absolute bottom-3 left-3 liquid-glass text-[#0F3D2E] text-[10px] font-semibold px-2.5 py-1 rounded-full flex items-center gap-1">
                          <Eye size={10} /> {t.product.view}
                        </span>
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlist(p)}
                        aria-pressed={saved}
                        aria-label={saved ? `Remove ${titleFor(p)} from wishlist` : `Save ${titleFor(p)} to wishlist`}
                        className={`liquid-pill absolute top-3 right-3 z-10 w-10 h-10 rounded-full shadow-md flex items-center justify-center transition ${
                          saved
                            ? 'bg-[#0F3D2E] text-[#C9A86A] border border-[#C9A86A]/40'
                            : 'bg-white/95 text-[#0F3D2E] border border-[#C9A86A]/25 hover:bg-white'
                        }`}
                      >
                        <Heart size={16} fill={saved ? '#C9A86A' : 'none'} className={saved ? 'text-[#C9A86A]' : 'text-[#0F3D2E]'} />
                      </button>
                    </div>
                    <div className="p-3.5 sm:p-4 flex flex-col flex-1">
                      <div className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8B7355] font-medium">
                        <span className="w-1 h-1 rounded-full bg-[#C9A86A]" /> {p.origin} • {p.category}
                      </div>
                      <h3 className="font-medium text-[13px] leading-5 mt-1.5 line-clamp-2 min-h-[40px]">{titleFor(p)}</h3>
                      <p className="text-[11px] text-[#8B7355] mt-1 line-clamp-2 leading-4 hidden sm:block">{stripHtml(descFor(p)).slice(0, 90)}…</p>
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#C9A86A]/10">
                        <div>
                          <div className="text-[11px] text-[#8B7355] line-through hidden sm:block tabular-nums">{formatPrice(p.price_thb * 1.2, currency)}</div>
                          <div className="font-semibold text-[15px] text-[#0F3D2E] tabular-nums">{formatPrice(p.price_thb, currency)}</div>
                          <div className="text-[10px] text-emerald-700 font-medium flex items-center gap-1"><Leaf size={10} /> {t.product.impact}</div>
                        </div>
                        <button
                          type="button"
                          onClick={() => addToBag(p)}
                          disabled={p.stock === 0}
                          className="liquid-pill bg-[#0F3D2E] text-white rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 shadow-md hover:shadow-lg whitespace-nowrap shrink-0"
                          aria-label={t.product.addToBag}
                        >
                          <ShoppingBag size={14} /> <span className="hidden sm:inline">{t.product.addToBag}</span><span className="sm:hidden">Add</span>
                        </button>
                      </div>
                    </div>
                  </article>
                )
              })}
            </div>

            {/* Apple DUO Adaptive Split-Pane Studio Inspector */}
            {duoMode && activeDuo && (
              <aside aria-label={ui.duoInspectorLabel} className="hidden lg:block lg:col-span-5 sticky top-[134px] liquid-glass rounded-[28px] p-5 shadow-2xl">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#C9A86A]/20">
                  <span className="text-[10px] font-bold tracking-[0.16em] text-[#8B7355] uppercase flex items-center gap-1.5">
                    <Columns2 size={13} className="text-[#C9A86A]" /> {ui.duoInspectorLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => openProduct(activeDuo)}
                    className="text-xs font-semibold text-[#0F3D2E] hover:text-[#1A5C45] inline-flex items-center gap-1"
                  >
                    {ui.openFullDetails} <ArrowUpRight size={13} />
                  </button>
                </div>

                <div className="relative aspect-[4/3] rounded-[20px] overflow-hidden bg-[#FFF8E8] mt-4 border border-[#C9A86A]/20">
                  <img
                    src={activeDuoImg}
                    alt={titleFor(activeDuo)}
                    onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                    className="w-full h-full object-cover"
                  />
                  {activeDuo.badge && (
                    <span className="absolute top-3 left-3 bg-[#0F3D2E] text-[#C9A86A] text-[10px] font-bold tracking-[0.12em] px-2.5 py-1 rounded-full">
                      {activeDuo.badge}
                    </span>
                  )}
                </div>

                {duoGallery.length > 1 && (
                  <div className="grid grid-cols-4 gap-2 mt-3">
                    {duoGallery.slice(0, 4).map((thumb, idx) => (
                      <button
                        key={`${thumb}-${idx}`}
                        type="button"
                        onClick={() => setDuoImageIdx(idx)}
                        className={`aspect-square rounded-xl overflow-hidden border-2 transition ${duoImageIdx === idx ? 'border-[#0F3D2E]' : 'border-transparent opacity-70 hover:opacity-100'}`}
                      >
                        <img src={thumb} alt="" className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-4">
                  <div className="text-[11px] uppercase tracking-[0.14em] text-[#8B7355] font-semibold">
                    {activeDuo.origin} • {activeDuo.category} • {activeDuo.stock} in stock
                  </div>
                  <h2 className="font-display text-2xl font-medium text-[#0F3D2E] mt-1 leading-snug">
                    {titleFor(activeDuo)}
                  </h2>
                  <div className="flex items-baseline gap-3 mt-2">
                    <span className="font-display text-2xl font-semibold text-[#0F3D2E] tabular-nums">
                      {formatPrice(activeDuo.price_thb, currency)}
                    </span>
                    <span className="text-xs text-[#8B7355] line-through tabular-nums">
                      {formatPrice(activeDuo.price_thb * 1.2, currency)}
                    </span>
                    <span className="text-[11px] font-semibold text-emerald-700 inline-flex items-center gap-1 ml-auto">
                      <Leaf size={11} /> {formatPrice(Math.round(activeDuo.price_thb * 0.03), currency)} {ui.goesToFund}
                    </span>
                  </div>
                  <p className="text-xs text-[#0F3D2E]/80 leading-relaxed mt-3 line-clamp-4">
                    {stripHtml(descFor(activeDuo))}
                  </p>
                  <div className="flex items-center gap-2.5 mt-5">
                    <button
                      type="button"
                      onClick={() => addToBag(activeDuo)}
                      disabled={activeDuo.stock === 0}
                      className="liquid-pill flex-1 bg-[#0F3D2E] text-white rounded-full py-3 px-4 text-xs font-semibold hover:bg-[#1A5C45] disabled:opacity-40 transition flex items-center justify-center gap-2 shadow-md"
                    >
                      <ShoppingBag size={15} /> {activeDuo.stock === 0 ? t.product.soldOut : t.product.addToBag}
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(activeDuo)}
                      aria-pressed={isInWishlist(activeDuo.id)}
                      className={`liquid-pill w-11 h-11 rounded-full border flex items-center justify-center transition ${
                        isInWishlist(activeDuo.id)
                          ? 'bg-[#0F3D2E] text-[#C9A86A] border-[#C9A86A]'
                          : 'bg-white text-[#0F3D2E] border-[#C9A86A]/35 hover:bg-[#FFF8E8]'
                      }`}
                    >
                      <Heart size={16} fill={isInWishlist(activeDuo.id) ? '#C9A86A' : 'none'} />
                    </button>
                  </div>
                </div>
              </aside>
            )}
          </div>

          {filtered.length === 0 && (
            <div className="text-center py-16 glass-card rounded-[24px] mt-6">
              <Search size={32} className="mx-auto text-[#C9A86A]/50" />
              <p className="text-sm text-[#8B7355] mt-3">{ui.noPiecesFound}</p>
              <button onClick={() => { setSearch(''); setCategory('all') }} className="mt-4 text-xs font-semibold bg-[#0F3D2E] text-white px-5 py-2 rounded-full">{ui.clearFilters}</button>
            </div>
          )}
        </section>
        )
      })()}

      {/* PRODUCT DETAIL */}
      {view === 'product' && selectedProduct && (() => {
        const gallery = (selectedProduct.images && selectedProduct.images.length > 0 ? selectedProduct.images : [selectedProduct.image])
          .filter(Boolean)
          .map(img => resolveProductImage(img, selectedProduct.category))
        const mainImg = gallery[activeImageIdx] || resolveProductImage(selectedProduct.image, selectedProduct.category)
        return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button onClick={() => setView('marketplace')} className="flex items-center gap-2 text-xs font-medium text-[#8B7355] hover:text-[#0F3D2E] mb-4">
            ← {ui.backToMarketplace}
          </button>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-[4/5] rounded-[24px] overflow-hidden bg-[#FFF8E8] border border-[#C9A86A]/15">
                <img
                  src={mainImg}
                  alt={titleFor(selectedProduct)}
                  onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                  className="w-full h-full object-cover"
                />
              </div>
              {gallery.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {gallery.slice(0, 4).map((img, i) => (
                    <button
                      key={`${img}-${i}`}
                      type="button"
                      onClick={() => setActiveImageIdx(i)}
                      aria-label={`View image ${i + 1} of ${titleFor(selectedProduct)}`}
                      aria-pressed={activeImageIdx === i}
                      className={`aspect-square rounded-2xl overflow-hidden bg-[#FFF8E8] border-2 transition ${
                        activeImageIdx === i ? 'border-[#0F3D2E] ring-2 ring-[#C9A86A]/40' : 'border-[#C9A86A]/15 opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={img}
                        alt=""
                        referrerPolicy="no-referrer"
                        onError={(e) => { e.currentTarget.src = FALLBACK_IMAGE }}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div>
              <div className="flex items-center gap-2 text-[11px] tracking-[0.14em] font-semibold text-[#C9A86A]">
                <span className="bg-[#0F3D2E] text-[#C9A86A] px-2.5 py-1 rounded-full">{selectedProduct.origin}</span>
                <span className="bg-[#FFF8E8] border border-[#C9A86A]/20 text-[#0F3D2E] px-2.5 py-1 rounded-full">{selectedProduct.category}</span>
                {selectedProduct.badge && <span className="bg-[#C9A86A] text-[#0F3D2E] px-2.5 py-1 rounded-full">{selectedProduct.badge}</span>}
              </div>
              <h1 className="font-display text-3xl sm:text-4xl font-medium leading-tight mt-4">{titleFor(selectedProduct)}</h1>
              <div className="flex items-center gap-3 mt-3">
                <div className="flex items-center gap-1 text-amber-500"><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /><Star size={14} fill="currentColor" /></div>
                <span className="text-xs text-[#8B7355]">4.9 (127 reviews) • {selectedProduct.stock} in stock</span>
              </div>
              <div className="mt-6 p-4 glass-card rounded-2xl">
                <div className="flex items-baseline gap-3">
                  <span className="font-display text-3xl font-semibold">{formatPrice(selectedProduct.price_thb, currency)}</span>
                  <span className="text-sm text-[#8B7355] line-through">{formatPrice(selectedProduct.price_thb * 1.25, currency)}</span>
                  <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-2 py-1 rounded-full">20% OFF</span>
                </div>
                <div className="text-xs text-[#8B7355] mt-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> {ui.taxSynced} • {currencies[currency].name}
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs bg-[#0F3D2E] text-[#C9A86A] rounded-full px-3 py-2 w-fit">
                  <Leaf size={12} /> {formatPrice(Math.round(selectedProduct.price_thb * 0.03), currency)} {ui.goesToFund}
                </div>
              </div>
              <SafeRichText html={descFor(selectedProduct)} className="text-sm leading-7 text-[#0F3D2E]/80 mt-6" />

              <div className="mt-6 space-y-3">
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => addToBag(selectedProduct)}
                    disabled={selectedProduct.stock === 0}
                    className="liquid-pill flex-1 bg-[#0F3D2E] text-white rounded-full py-4 px-6 font-semibold text-sm tracking-wide hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed transition shadow-lg flex items-center justify-center gap-2"
                  >
                    <ShoppingBag size={18} /> {selectedProduct.stock === 0 ? t.product.soldOut : `${t.product.addToBag} — ${formatPrice(selectedProduct.price_thb, currency)}`}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(selectedProduct)}
                    aria-pressed={isInWishlist(selectedProduct.id)}
                    aria-label={
                      isInWishlist(selectedProduct.id)
                        ? `Remove ${titleFor(selectedProduct)} from wishlist`
                        : `Save ${titleFor(selectedProduct)} to wishlist`
                    }
                    className={`liquid-pill rounded-full px-6 py-4 font-semibold text-sm border transition flex items-center justify-center gap-2 whitespace-nowrap shrink-0 ${
                      isInWishlist(selectedProduct.id)
                        ? 'bg-[#FFF8E8] border-[#C9A86A] text-[#0F3D2E] shadow-sm'
                        : 'bg-white border-[#C9A86A]/35 text-[#0F3D2E] hover:bg-[#FFF8E8]'
                    }`}
                  >
                    <Heart
                      size={18}
                      fill={isInWishlist(selectedProduct.id) ? '#C9A86A' : 'none'}
                      className={isInWishlist(selectedProduct.id) ? 'text-[#C9A86A]' : 'text-[#0F3D2E]'}
                    />
                    <span>
                      {isInWishlist(selectedProduct.id) ? ui.savedToWishlist : ui.saveToWishlist}
                    </span>
                  </button>
                </div>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><Truck size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">{ui.freeShippingLabel}</div><div className="text-[#8B7355]">2-4 days</div></div>
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><RotateCcw size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">{ui.freeReturns}</div><div className="text-[#8B7355]">30 days</div></div>
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><ShieldCheck size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">Authentic</div><div className="text-[#8B7355]">Verified</div></div>
                </div>
                <div className="liquid-glass rounded-2xl p-4 flex items-start gap-3">
                  <Info size={16} className="text-[#C9A86A] mt-0.5 shrink-0" />
                  <div className="text-xs leading-5 text-[#0F3D2E]/70">
                    <span className="font-semibold text-[#0F3D2E]">Shopify Checkout:</span> {ui.shopifyNote}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
        )
      })()}

      {/* WISHLIST SECTION */}
      {view === 'wishlist' && (
        <WishlistSection
          items={wishlistProducts}
          currency={currency}
          lang={lang}
          onRemove={toggleWishlist}
          onAddToBag={addToBag}
          onSelectProduct={openProduct}
          onAddAllToBag={addAllWishlistToBag}
          onClearWishlist={clearWishlist}
          onBrowseMarketplace={() => setView('marketplace')}
        />
      )}

      {/* MY ORDERS SECTION */}
      {view === 'orders' && (
        <MyOrdersSection
          lang={lang}
          currency={currency}
          onBrowseMarketplace={() => setView('marketplace')}
          toast={toast}
        />
      )}

      {/* IMPACT DASHBOARD */}
      {view === 'impact' && (() => {
        const byDateSeries = impact && impact.byDate.length > 0 ? impact.byDate : DEFAULT_IMPACT_BY_DATE
        const byCountrySeries = impact && impact.byCountry.length > 0 ? impact.byCountry : DEFAULT_IMPACT_BY_COUNTRY
        const byCategorySeries = impact && impact.byCategory.length > 0 ? impact.byCategory : DEFAULT_IMPACT_BY_CATEGORY
        const recentSeries = impact && impact.recent.length > 0 ? impact.recent : DEFAULT_IMPACT_RECENT
        const maxAmount = Math.max(...byDateSeries.map(x => x.amount), 3500)

        return (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center max-w-3xl mx-auto">
            <div className="inline-flex items-center gap-2 bg-[#0F3D2E] text-[#C9A86A] rounded-full px-4 py-1.5 text-[11px] tracking-[0.16em] font-semibold">
              <Leaf size={12} /> LIVE CONSERVATION LEDGER
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-light mt-4">{t.impact.title}</h1>
            <p className="text-sm text-[#8B7355] mt-3 leading-6">{t.impact.subtitle}</p>
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mt-8">
            {[
              { label: t.impact.totalDonated, value: impact ? `${(impact.totalDonated || 0).toLocaleString()} THB` : '—', sub: `≈ ${impact ? formatPrice(impact.totalDonated || 0, currency) : '—'}`, icon: Heart, color: '#C9A86A' },
              { label: t.impact.leopards, value: impact?.leopardsProtected || '—', sub: 'Across 3 reserves', icon: Award, color: '#0F3D2E' },
              { label: t.impact.hectares, value: impact?.hectaresProtected?.toLocaleString() || '—', sub: 'Protected habitat', icon: MapPin, color: '#1A5C45' },
              { label: t.impact.ateliers, value: '47', sub: 'Fair-wage partners', icon: Users, color: '#8B5A2B' },
            ].map(stat => (
              <div key={stat.label} className="glass-card rounded-[20px] p-5">
                <div className="w-10 h-10 rounded-full flex items-center justify-center" style={{ background: `${stat.color}15`, color: stat.color }}><stat.icon size={18} /></div>
                <div className="font-display text-2xl font-semibold mt-4">{stat.value}</div>
                <div className="text-xs font-semibold tracking-wide mt-1">{stat.label}</div>
                <div className="text-[11px] text-[#8B7355] mt-1">{stat.sub}</div>
              </div>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6 mt-6">
            <div className="lg:col-span-2 glass-card rounded-[20px] p-6">
              <h3 className="font-semibold flex items-center gap-2"><TrendingUp size={16} className="text-[#C9A86A]" /> {ui.donationsByDate}</h3>
              <div className="mt-6 flex items-end gap-1 h-32">
                {byDateSeries.map((d, i) => {
                  const h = Math.max(8, (d.amount / maxAmount) * 100)
                  return (
                    <div key={`${d.date}-${i}`} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full rounded-t-lg bg-gradient-to-t from-[#0F3D2E] to-[#C9A86A] transition-all hover:opacity-80" style={{ height: `${h}%`, minHeight: 8 }} title={`${d.date}: ${d.amount} THB`} />
                      <span className="text-[8px] text-[#8B7355] hidden sm:block truncate w-full text-center">{d.date.slice(5)}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 flex items-center gap-4 text-[11px] text-[#8B7355]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#0F3D2E]" /> Donations</span>
                <span className="flex items-center gap-1"><Clock size={12} /> Updated live via Ledger</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-card rounded-[20px] p-6">
                <h3 className="font-semibold flex items-center gap-2"><Globe size={16} className="text-[#C9A86A]" /> {ui.byCountry}</h3>
                <div className="mt-4 space-y-3">
                  {byCountrySeries.slice(0, 5).map(c => (
                    <div key={c.country} className="flex items-center justify-between">
                      <span className="text-sm">{c.country}</span>
                      <span className="text-xs font-semibold bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-2.5 py-1 tabular-nums">{c.amount.toLocaleString()} THB</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-[20px] p-6">
                <h3 className="font-semibold flex items-center gap-2"><Gift size={16} className="text-[#C9A86A]" /> {ui.byCategory}</h3>
                <div className="mt-4 space-y-3">
                  {byCategorySeries.slice(0, 5).map(c => (
                    <div key={c.category} className="flex items-center justify-between">
                      <span className="text-sm capitalize">{c.category}</span>
                      <span className="text-xs font-semibold bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-2.5 py-1 tabular-nums">{c.amount.toLocaleString()} THB</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 liquid-glass rounded-[20px] p-6 border border-[#C9A86A]/20">
            <h3 className="font-semibold flex items-center gap-2"><Zap size={16} className="text-[#C9A86A]" /> {ui.recentContributions}</h3>
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {recentSeries.map(r => (
                <div key={r.id || r.orderId} className="bg-white rounded-2xl p-4 border border-[#C9A86A]/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold">{r.country} • {r.category}</div>
                    <div className="text-[11px] text-[#8B7355]">{new Date(r.created_at).toLocaleDateString()} • Verified ✓</div>
                  </div>
                  <span className="text-sm font-bold text-emerald-700 tabular-nums">+{r.amount_thb} THB</span>
                </div>
              ))}
            </div>
          </div>
        </section>
        )
      })()}

      {/* KIDS SAFARI */}
      {view === 'kids' && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-br from-[#0F3D2E] via-[#1A5C45] to-[#0F3D2E] rounded-[32px] p-6 sm:p-10 text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-96 h-96 bg-[#C9A86A]/15 rounded-full blur-[60px]" />
            <div className="relative flex flex-col lg:flex-row items-start justify-between gap-6">
              <div>
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-md border border-white/15 rounded-full px-3 py-1.5 text-[11px] tracking-[0.14em] font-semibold">
                  <Sparkles size={12} className="text-[#C9A86A]" /> PETITE ROSETTE • AGES 6-12
                </div>
                <h1 className="font-display text-4xl font-light mt-4">{t.kids.title}</h1>
                <p className="text-white/70 text-sm mt-2 max-w-xl">{t.kids.subtitle}</p>
                <div className="flex items-center gap-3 mt-4">
                  <span className="bg-[#C9A86A] text-[#0F3D2E] rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1"><Trophy size={12} /> {kidsProgress.score} pts</span>
                  <span className="bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs font-medium">Level {explorerLevel} Explorer</span>
                </div>
              </div>
              <img src={LEOPARD_STUDIO_IMAGES.kids} alt="Petite Rosette Leopard Safari" className="w-full lg:w-72 h-48 object-cover rounded-[20px] border-2 border-white/20" />
            </div>
          </div>

          <div className="flex gap-2 mt-6 bg-white rounded-full p-1.5 w-fit border border-[#C9A86A]/15">
            {([
              { id: 'quiz', label: t.kids.quiz, icon: BookOpen },
              { id: 'badges', label: t.kids.badges, icon: Award },
              { id: 'missions', label: t.kids.missions, icon: Target },
            ] as const).map(tab => (
              <button key={tab.id} onClick={() => setKidsTab(tab.id)} className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition ${kidsTab === tab.id ? 'bg-[#0F3D2E] text-white shadow-md' : 'text-[#0F3D2E]/60 hover:text-[#0F3D2E]'}`}>
                <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>

          {kidsTab === 'quiz' && (
            <div className="mt-6 grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 glass-card rounded-[24px] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.14em] font-bold text-[#C9A86A]">QUESTION {(quizIdx % activeQuizzes.length) + 1} / {activeQuizzes.length} • {currentQuiz.points} PTS</span>
                  <span className="text-xs bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-3 py-1">Score: {kidsProgress.score}</span>
                </div>
                <h3 className="font-display text-xl font-medium mt-4">{currentQuiz.question}</h3>
                <div className="grid gap-3 mt-6">
                  {currentQuiz.options.map((opt, i) => {
                    const isSelected = quizAnswered === i
                    const isCorrect = currentQuiz.correct_index === i
                    const showResult = quizAnswered !== null
                    return (
                      <button
                        key={opt}
                        onClick={() => {
                          if (quizAnswered !== null) return
                          setQuizAnswered(i)
                          if (i === currentQuiz.correct_index && !kidsProgress.answeredQuizIds.includes(currentQuiz.id)) {
                            setKidsProgress(prev => ({
                              ...prev,
                              score: prev.score + currentQuiz.points,
                              answeredQuizIds: [...prev.answeredQuizIds, currentQuiz.id],
                            }))
                          }
                        }}
                        className={`text-left p-4 rounded-2xl border-2 flex items-center justify-between transition ${!showResult ? 'bg-white border-[#C9A86A]/15 hover:border-[#C9A86A] hover:bg-[#FFFBF0]' : isCorrect ? 'bg-emerald-50 border-emerald-500 text-emerald-800' : isSelected ? 'bg-red-50 border-red-400 text-red-700' : 'bg-white border-[#C9A86A]/10 opacity-60'}`}
                      >
                        <span className="text-sm font-medium">{opt}</span>
                        {showResult && isCorrect && <Check size={18} className="text-emerald-600" />}
                        {showResult && isSelected && !isCorrect && <X size={18} className="text-red-500" />}
                      </button>
                    )
                  })}
                </div>
                {quizAnswered !== null && (
                  <div className="mt-4 bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-2xl p-4">
                    <p className="text-xs font-semibold text-[#0F3D2E]">{quizAnswered === currentQuiz.correct_index ? '✓ Correct!' : '✗ Not quite'} — {currentQuiz.explanation}</p>
                    <button onClick={() => { setQuizIdx(i => i + 1); setQuizAnswered(null) }} className="mt-3 bg-[#0F3D2E] text-white px-5 py-2 rounded-full text-xs font-semibold">Next Question →</button>
                  </div>
                )}
              </div>
              <div className="glass rounded-[24px] p-6 bg-gradient-to-br from-[#FFF8E8] to-white border border-[#C9A86A]/20">
                <h4 className="font-semibold flex items-center gap-2"><Trophy size={16} className="text-[#C9A86A]" /> Your Progress</h4>
                <div className="mt-4 space-y-3">
                  <div className="flex justify-between text-xs"><span>Explorer Level</span><span className="font-bold">{explorerLevel} / 5</span></div>
                  <div className="h-2 bg-[#C9A86A]/20 rounded-full overflow-hidden"><div className="h-full bg-[#C9A86A] rounded-full transition-all" style={{ width: `${Math.min(100, explorerLevel * 20)}%` }} /></div>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {kidsBadges.slice(0, 3).map(b => (
                      <div key={b.id} className={`bg-white border rounded-2xl p-3 text-center text-xl ${isBadgeEarned(b) ? 'border-[#C9A86A]' : 'border-[#C9A86A]/15 opacity-50'}`} title={b.name}>
                        {b.icon}
                      </div>
                    ))}
                  </div>
                  <button onClick={() => setKidsTab('badges')} className="w-full mt-2 bg-white border border-[#C9A86A]/20 rounded-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"><Award size={14} /> View Badges ({kidsBadges.filter(isBadgeEarned).length}/{kidsBadges.length})</button>
                </div>
              </div>
            </div>
          )}

          {kidsTab === 'badges' && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {kidsBadges.map(b => {
                const earned = isBadgeEarned(b)
                return (
                  <div key={b.id} className={`rounded-[20px] p-5 border-2 text-center ${earned ? 'bg-white border-[#C9A86A] shadow-md' : 'bg-white/60 border-[#C9A86A]/15 opacity-70'}`}>
                    <div className="text-3xl">{b.icon}</div>
                    <div className="font-semibold text-sm mt-2">{b.name}</div>
                    <div className={`text-[10px] font-bold tracking-widest mt-1 px-2 py-0.5 rounded-full inline-block ${b.rarity === 'Legendary' ? 'bg-amber-500 text-white' : b.rarity === 'Epic' ? 'bg-purple-500 text-white' : b.rarity === 'Rare' ? 'bg-blue-500 text-white' : 'bg-[#C9A86A] text-white'}`}>{b.rarity}</div>
                    <div className="text-[11px] text-[#8B7355] mt-2">{b.desc}</div>
                    {earned && <div className="mt-3 text-[11px] font-bold text-emerald-600 flex items-center justify-center gap-1"><Check size={12} /> Earned</div>}
                  </div>
                )
              })}
            </div>
          )}

          {kidsTab === 'missions' && (
            <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {kidsMissions.map(m => {
                const completed = kidsProgress.completedMissionIds.includes(m.id) || m.progress >= 100
                const pct = completed ? 100 : m.progress
                return (
                  <div key={m.id} className="glass-card rounded-[20px] p-6 flex flex-col justify-between">
                    <div>
                      <div className="text-2xl">{m.icon}</div>
                      <h4 className="font-semibold mt-2">{m.title}</h4>
                      <p className="text-xs text-[#8B7355] mt-1">{m.desc}</p>
                      <div className="mt-4">
                        <div className="flex justify-between text-[11px] font-medium"><span>Progress</span><span>{pct}%</span></div>
                        <div className="h-2 bg-[#C9A86A]/15 rounded-full overflow-hidden mt-1"><div className="h-full bg-[#0F3D2E] rounded-full transition-all" style={{ width: `${pct}%` }} /></div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2">
                      <div className="text-[11px] bg-[#FFF8E8] border border-[#C9A86A]/15 rounded-full px-3 py-1.5 inline-flex items-center gap-1"><Gift size={12} className="text-[#C9A86A]" /> {m.reward}</div>
                      {completed ? (
                        <span className="text-[11px] font-bold text-emerald-700 flex items-center gap-1"><Check size={12} /> Completed</span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => completeMission(m)}
                          className="bg-[#0F3D2E] text-white rounded-full px-3.5 py-1.5 text-[11px] font-semibold hover:bg-[#1A5C45] transition"
                        >
                          Complete Mission
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </section>
      )}

      {/* ABOUT */}
      {view === 'about' && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="inline-flex items-center gap-2 bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-3 py-1.5 text-[11px] tracking-[0.14em] font-semibold">MAISON ROSETTE • EST. 2019</div>
              <h1 className="font-display text-4xl sm:text-5xl font-light leading-tight mt-4">Luxury with<br /><span className="italic text-[#C9A86A]">Purpose</span></h1>
              <p className="text-sm leading-7 text-[#0F3D2E]/70 mt-4">
                {ui.aboutStory}
              </p>
              <div className="grid grid-cols-3 gap-4 mt-8">
                {[
                  { v: '47', l: 'Ateliers' },
                  { v: '18', l: 'Countries' },
                  { v: '100%', l: 'Sustainable' },
                ].map(s => (
                  <div key={s.l} className="text-center bg-white border border-[#C9A86A]/15 rounded-2xl p-4">
                    <div className="font-display text-2xl font-semibold text-[#0F3D2E]">{s.v}</div>
                    <div className="text-[11px] tracking-widest text-[#8B7355] font-medium">{s.l}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <img src={LEOPARD_STUDIO_IMAGES.bags} alt="Maison Rosette Leopard Atelier" className="rounded-[24px] w-full aspect-[4/3] object-cover border border-[#C9A86A]/15" />
              <div className="absolute bottom-4 left-4 right-4 liquid-glass rounded-2xl p-4 flex items-center gap-3">
                <img src="/images/logo.png" alt="" className="w-10 h-10 rounded-full object-cover" />
                <div><div className="text-xs font-bold">Maison Rosette</div><div className="text-[11px] text-[#8B7355]">Bangkok • Paris • Milan</div></div>
                <span className="ml-auto bg-[#0F3D2E] text-white text-[10px] px-3 py-1 rounded-full font-semibold">VERIFIED</span>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ADMIN DASHBOARD */}
      {view === 'admin' && (
        <AdminDashboard toast={toast} onClose={() => setView('home')} onCatalogUpdated={loadStorefrontData} />
      )}

      {/* LEGAL & CLIENT SERVICES */}
      {view === 'legal' && (
        <LegalInfoSection
          activeTab={legalTab}
          onTabChange={setLegalTab}
          lang={lang}
          onOpenConcierge={() => setConciergeOpen(true)}
        />
      )}

      {/* CART DRAWER - Shopify Checkout Flow */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-[#0F3D2E]/30 backdrop-blur-sm" onClick={closeCartDrawer} aria-hidden="true" />
          <div className="relative w-full max-w-[440px] bg-[#FFFBF0] h-full shadow-2xl flex flex-col animate-in slide-in-from-right">
            <div className="flex items-center justify-between p-5 border-b border-[#C9A86A]/15">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#C9A86A]" /> {t.cart.title} <span className="bg-[#0F3D2E] text-white text-xs px-2 py-0.5 rounded-full">{cartCount}</span>
              </h2>
              <button onClick={closeCartDrawer} className="w-8 h-8 rounded-full bg-white border border-[#C9A86A]/20 flex items-center justify-center hover:bg-[#FFF8E8]" aria-label="Close cart"><X size={16} /></button>
            </div>

            {checkoutStep === 'success' && lastConfirmedOrder ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center"><Check size={28} className="text-emerald-600" /></div>
                <h3 className="font-display text-2xl font-semibold mt-4">{ui.thankYou}</h3>
                <p className="text-sm text-[#8B7355] mt-2 leading-6">{ui.orderConfirmedDesc}</p>
                <div className="mt-6 bg-white border border-[#C9A86A]/15 rounded-2xl p-4 w-full text-left text-xs space-y-2">
                  <div className="flex justify-between"><span className="text-[#8B7355]">Order</span><span className="font-semibold tabular-nums">#{lastConfirmedOrder.id.slice(0, 12)}</span></div>
                  <div className="flex justify-between"><span className="text-[#8B7355]">{t.cart.donation}</span><span className="font-semibold text-emerald-700 tabular-nums">{formatPrice(lastConfirmedOrder.donation_thb, currency)}</span></div>
                  <div className="flex justify-between font-bold border-t border-[#C9A86A]/15 pt-2"><span>{t.cart.total}</span><span className="tabular-nums">{formatPrice(lastConfirmedOrder.total_thb, currency)}</span></div>
                </div>
                <div className="mt-5 w-full space-y-2.5">
                  {shopifyCheckoutUrl && (
                    <a
                      href={shopifyCheckoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full bg-[#0F3D2E] text-white rounded-full py-3 font-semibold text-sm hover:bg-[#1A5C45] transition flex items-center justify-center gap-2 shadow-md"
                    >
                      Continue to Shopify Checkout <ArrowUpRight size={15} />
                    </a>
                  )}
                  <button
                    type="button"
                    onClick={() => void generateReceiptPDF(lastConfirmedOrder, lang)}
                    className="w-full bg-white border border-[#C9A86A]/40 text-[#0F3D2E] rounded-full py-2.5 font-semibold text-xs hover:bg-[#FFF8E8] transition flex items-center justify-center gap-2"
                  >
                    <Receipt size={14} className="text-[#C9A86A]" /> Download PDF Receipt
                  </button>
                  <button
                    type="button"
                    onClick={() => { setCartOpen(false); setCheckoutStep('cart'); setLastConfirmedOrder(null); setShopifyCheckoutUrl(null); setView('orders') }}
                    className="w-full bg-[#C9A86A] text-[#0F3D2E] rounded-full py-3 font-semibold text-sm hover:bg-[#E8C99A] transition"
                  >
                    View {t.nav.orders}
                  </button>
                  <button onClick={() => { setCartOpen(false); setCheckoutStep('cart'); setLastConfirmedOrder(null); setShopifyCheckoutUrl(null); setView('marketplace') }} className="w-full bg-[#0F3D2E] text-white rounded-full py-3 font-semibold text-sm">{t.cart.continue}</button>
                </div>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/15 flex items-center justify-center"><ShoppingBag size={28} className="text-[#C9A86A]/50" /></div>
                <p className="text-sm font-medium mt-4">{t.cart.empty}</p>
                <p className="text-xs text-[#8B7355] mt-1">{ui.addLeopardLuxury}</p>
                <button onClick={() => { setCartOpen(false); setView('marketplace') }} className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-2.5 text-sm font-semibold">{t.cart.continue}</button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-auto p-4 space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="bg-white rounded-2xl p-3 flex gap-3 border border-[#C9A86A]/10">
                      <img src={resolveProductImage(item.image, item.category)} alt={titleFor(item)} className="w-20 h-20 rounded-xl object-cover bg-[#FFF8E8]" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs font-semibold leading-tight line-clamp-2">{titleFor(item)}</div>
                        <div className="text-[11px] text-[#8B7355]">{item.origin}</div>
                        <div className="text-sm font-bold mt-1">{formatPrice(item.price_thb, currency)}</div>
                        <div className="flex items-center gap-2 mt-2">
                          <button onClick={() => updateQty(item.id, -1)} className="w-7 h-7 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/20 flex items-center justify-center hover:bg-white" aria-label="Decrease quantity"><Minus size={12} /></button>
                          <span className="text-xs font-bold w-6 text-center">{item.quantity}</span>
                          <button onClick={() => updateQty(item.id, 1)} className="w-7 h-7 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center hover:bg-[#1A5C45]" aria-label="Increase quantity"><Plus size={12} /></button>
                          <button onClick={() => removeItem(item.id)} className="ml-auto text-[11px] text-red-500 hover:text-red-700 font-medium">{t.cart.remove}</button>
                        </div>
                      </div>
                    </div>
                  ))}

                  {/* Checkout form */}
                  {checkoutStep !== 'cart' && (
                    <div className="bg-white rounded-2xl p-4 border border-[#C9A86A]/15 space-y-3">
                      <h4 className="font-semibold text-sm">Checkout Details</h4>
                      {!user && (
                        <button
                          type="button"
                          onClick={() => signIn().catch(() => toast('Sign in cancelled'))}
                          className="w-full bg-[#FFF8E8] border border-[#C9A86A]/30 text-[#0F3D2E] rounded-full py-2.5 px-3 text-xs font-semibold flex items-center justify-center gap-2 hover:bg-[#FFFBF0]"
                        >
                          <LogIn size={14} className="text-[#C9A86A]" /> Sign in with Google to save order
                        </button>
                      )}
                      <label className="block text-xs font-medium">Email *<input value={effectiveCheckoutEmail} onChange={e => setEmailOverride(e.target.value)} placeholder="you@email.com" className="mt-1 w-full border border-[#C9A86A]/20 rounded-full px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A86A]/30" /></label>
                      <label className="block text-xs font-medium">Shipping Country
                        <select value={country} onChange={e => setCountry(e.target.value)} className="mt-1 w-full border border-[#C9A86A]/20 rounded-full px-3 py-2.5 text-sm bg-white">
                          <option>Thailand</option><option>France</option><option>USA</option><option>UK</option><option>Singapore</option><option>Japan</option><option>UAE</option>
                        </select>
                      </label>
                      <div className="flex items-center gap-2 text-[11px] text-[#8B7355] bg-[#FFF8E8] rounded-full px-3 py-2 border border-[#C9A86A]/15">
                        <ShieldCheck size={14} className="text-emerald-600" /> Shopify Checkout • Currency: {currency} • Secure
                      </div>
                    </div>
                  )}
                </div>

                <div className="border-t border-[#C9A86A]/15 p-4 bg-white space-y-3">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between"><span className="text-[#8B7355]">{t.cart.subtotal}</span><span className="font-semibold">{formatPrice(subtotalTHB, currency)}</span></div>
                    <div className="flex justify-between text-emerald-700 bg-emerald-50 rounded-full px-3 py-2 border border-emerald-100"><span className="flex items-center gap-1"><Leaf size={12} /> {t.cart.donation}</span><span className="font-bold">{formatPrice(donationTHB, currency)}</span></div>
                    <div className="flex justify-between font-bold text-base border-t border-[#C9A86A]/15 pt-3"><span>{t.cart.total}</span><span>{formatPrice(subtotalTHB, currency)}</span></div>
                    <div className="text-[11px] text-[#8B7355] flex items-center gap-1"><Info size={12} /> {ui.donationIncludedShopify}</div>
                  </div>

                  {checkoutStep === 'cart' ? (
                    <button onClick={() => setCheckoutStep('details')} className="w-full bg-[#0F3D2E] text-white rounded-full py-3.5 font-semibold text-sm hover:bg-[#1A5C45] transition flex items-center justify-center gap-2">
                      {t.cart.checkout} <ChevronRight size={16} />
                    </button>
                  ) : (
                    <div className="space-y-2">
                      <button onClick={() => handleShopifyCheckout('shopify')} className="w-full bg-[#0F3D2E] text-white rounded-full py-3.5 font-semibold text-sm hover:bg-[#1A5C45] transition flex items-center justify-center gap-2 shadow-md">
                        <CreditCard size={16} /> Pay {formatPrice(subtotalTHB, currency)} • Shopify
                      </button>
                      <button onClick={handlePromptPay} className="w-full bg-white border-2 border-[#0F3D2E] text-[#0F3D2E] rounded-full py-3 font-semibold text-sm hover:bg-[#FFFBF0] transition flex items-center justify-center gap-2">
                        <QrCode size={16} /> PromptPay QR • {formatPrice(subtotalTHB, currency)}
                      </button>
                      <button onClick={() => setCheckoutStep('cart')} className="w-full text-xs text-[#8B7355] py-2">← Back to bag</button>
                    </div>
                  )}
                  <div className="flex items-center justify-center gap-3 text-[10px] text-[#8B7355] pt-2">
                    <span className="flex items-center gap-1"><ShieldCheck size={10} /> Secure</span>
                    <span>•</span>
                    <span>Shopify</span>
                    <span>•</span>
                    <span>Stripe</span>
                    <span>•</span>
                    <span>PayPal</span>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* PromptPay Modal */}
      {showPromptPay && promptPayData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-[#0F3D2E]/40 backdrop-blur-sm" onClick={() => setShowPromptPay(false)} />
          <div className="relative bg-white rounded-[24px] p-6 max-w-sm w-full shadow-2xl border border-[#C9A86A]/20">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold flex items-center gap-2"><QrCode size={18} className="text-[#0F3D2E]" /> PromptPay QR</h3>
              <button onClick={() => setShowPromptPay(false)} className="w-8 h-8 rounded-full bg-[#FFF8E8] flex items-center justify-center"><X size={14} /></button>
            </div>
            <div className="bg-[#0F3D2E] rounded-2xl p-4 text-center">
              <div className="bg-white rounded-xl p-4 mx-auto w-fit">
                {promptPayData.qrDataUrl ? (
                  <img src={promptPayData.qrDataUrl} alt="PromptPay QR Code" className="w-48 h-48 rounded-lg mx-auto" />
                ) : (
                  <div className="w-48 h-48 bg-gradient-to-br from-[#0F3D2E] to-[#1A5C45] rounded-xl flex flex-col items-center justify-center text-white p-4">
                    <QrCode size={64} className="text-[#C9A86A]" />
                    <div className="text-[10px] tracking-widest mt-2 font-mono break-all">{promptPayData.qrPayload.slice(0, 32)}...</div>
                  </div>
                )}
                <div className="text-xs font-bold text-[#0F3D2E] mt-2 tabular-nums">{formatPrice(subtotalTHB, currency)}</div>
              </div>
              <div className="text-[#C9A86A] text-xs font-semibold mt-3">{promptPayData.promptPayId}</div>
              <div className="text-white/70 text-[11px] mt-1">{promptPayData.instructions}</div>
            </div>
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs leading-5">
              <span className="font-bold">Thai PromptPay EMVCo QR:</span> Scan with Bangkok Bank, KBank, SCB, or any Thai banking app. Expires in 15 minutes.
            </div>
            <button onClick={() => { setShowPromptPay(false); void handleShopifyCheckout('promptpay') }} className="w-full mt-4 bg-[#0F3D2E] text-white rounded-full py-3 text-sm font-semibold">I’ve Paid — Confirm Order</button>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed top-24 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((msg, i) => (
          <div key={i} className="bg-[#0F3D2E] text-white px-4 py-3 rounded-full shadow-xl text-sm font-medium flex items-center gap-2 pointer-events-auto">
            <span className="w-6 h-6 rounded-full bg-[#C9A86A] flex items-center justify-center text-[#0F3D2E]"><Check size={12} /></span> {msg}
          </div>
        ))}
      </div>

      {/* Floating Chat with Concierge */}
      <ConciergeChat lang={lang} isOpen={conciergeOpen} onOpenChange={setConciergeOpen} />

      {/* 100% Responsive iOS 27 Liquid Glass One-Hand Navigation Bar with Back to Top */}
      <OneHandNavBar
        currentView={view}
        lang={lang}
        wishlistCount={wishlistIds.length}
        cartCount={cartCount}
        onSelectView={(v) => setView(v)}
        onOpenBag={() => setCartOpen(true)}
      />

      {/* Footer */}
      <footer className="mt-12 bg-[#0F3D2E] text-[#FFF8E7] relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A86A' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          {/* Atelier Newsletter Bar */}
          <div className="mb-10 pb-8 border-b border-white/10 grid lg:grid-cols-[1.1fr_0.9fr] gap-6 items-center">
            <div>
              <div className="text-[10px] tracking-[0.18em] font-semibold text-[#C9A86A] uppercase">
                {ui.newsletterEyebrow}
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-light text-[#FFF8E7] mt-1">
                {ui.newsletterHeading}
              </h2>
            </div>
            <form onSubmit={handleNewsletterSubmit} className="flex flex-col sm:flex-row gap-2.5 w-full" noValidate>
              <label htmlFor="footer-newsletter-email" className="sr-only">
                {ui.newsletterEmailLabel}
              </label>
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={newsletterEmail}
                onChange={e => setNewsletterEmail(e.target.value)}
                placeholder={ui.newsletterPlaceholder}
                className="flex-1 bg-white/10 border border-white/20 text-white placeholder:text-white/50 rounded-full px-5 py-3 text-sm focus:outline-none focus:border-[#C9A86A] focus:ring-2 focus:ring-[#C9A86A]/30"
              />
              <button
                type="submit"
                disabled={newsletterLoading}
                className="bg-[#C9A86A] text-[#0F3D2E] hover:bg-[#E8C99A] disabled:opacity-60 rounded-full px-6 py-3 text-xs font-bold tracking-[0.12em] uppercase transition whitespace-nowrap shrink-0 shadow-md"
              >
                {newsletterLoading ? ui.newsletterJoining : ui.newsletterSubscribe}
              </button>
            </form>
          </div>

          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3">
                <img src="/images/logo.png" alt="Rosette Bazaar" className="w-10 h-10 rounded-full object-cover border border-[#C9A86A]/30" />
                <div><div className="font-display font-semibold tracking-[0.14em] text-xs">ROSETTE BAZAAR</div><div className="text-[9px] tracking-[0.2em] text-[#C9A86A]">BANGKOK — PARIS</div></div>
              </div>
              <p className="text-xs text-white/60 mt-4 leading-6">{t.footer.tagline} — {ui.footerSubline}</p>
              <div className="flex gap-2 mt-4">
                {[
                  { code: 'IG', label: 'Instagram @rosette.bazaar' },
                  { code: 'TT', label: 'TikTok @rosette.bazaar' },
                  { code: 'X', label: 'X @rosettebazaar' },
                ].map(s => (
                  <button
                    key={s.code}
                    type="button"
                    onClick={() => toast(`Follow Maison Rosette — ${s.label}`)}
                    className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[11px] hover:bg-white/15 transition"
                    aria-label={s.label}
                  >
                    {s.code}
                  </button>
                ))}
              </div>
            </div>
            {[
              {
                title: ui.exploreCol,
                links: [
                  { l: t.nav.marketplace, v: 'marketplace' as const },
                  { l: t.nav.wishlist, v: 'wishlist' as const },
                  { l: t.nav.orders, v: 'orders' as const },
                  { l: t.nav.impact, v: 'impact' as const },
                  { l: t.nav.kids, v: 'kids' as const },
                  { l: t.nav.about, v: 'about' as const },
                ],
              },
              {
                title: ui.helpCol,
                links: [
                  { l: 'Shipping & Returns', v: 'legal' as const, tab: 'shipping' as LegalTab },
                  { l: 'Size Guide', v: 'legal' as const, tab: 'sizing' as LegalTab },
                  { l: 'Contact Concierge', v: 'concierge' as const },
                  { l: 'FAQ', v: 'legal' as const, tab: 'faq' as LegalTab },
                ],
              },
              {
                title: ui.legalCol,
                links: [
                  { l: 'Privacy Policy', v: 'legal' as const, tab: 'privacy' as LegalTab },
                  { l: 'Terms of Service', v: 'legal' as const, tab: 'terms' as LegalTab },
                  { l: 'Orders & Receipts', v: 'orders' as const },
                ],
              },
            ].map(col => (
              <div key={col.title}>
                <div className="text-xs font-semibold tracking-[0.14em] text-[#C9A86A]">{col.title}</div>
                <div className="mt-3 space-y-2">
                  {col.links.map(link => (
                    <button
                      key={link.l}
                      type="button"
                      onClick={() => {
                        if (link.v === 'concierge') {
                          setConciergeOpen(true)
                        } else {
                          if ('tab' in link && link.tab) {
                            setLegalTab(link.tab)
                          }
                          setView(link.v)
                          window.scrollTo(0, 0)
                        }
                      }}
                      className="block text-xs text-white/70 hover:text-white text-left"
                    >
                      {link.l}
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-white/50">
            <span>{t.footer.rights}</span>
            <span className="flex items-center gap-2">Made with <Heart size={10} fill="#C9A86A" className="text-[#C9A86A]" /> for wild beauty • PWA Ready • Shopify Synced • WCAG AA</span>
          </div>
        </div>
      </footer>

      {/* PWA install hint + a11y live region */}
      <div aria-live="polite" className="sr-only">{cartCount} items in bag</div>
    </div>
  )
}
