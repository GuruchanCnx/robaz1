import { useCallback, useEffect, useState, useRef } from 'react'
import { formatPrice, currencies, type CurrencyCode } from './lib/currencies'
import { translations, type Lang } from './lib/i18n'
import { generateReceiptPDF } from './lib/pdf'
import { ShoppingBag, X, Search, Globe, Sparkles, Heart, Star, Award, Leaf, ChevronRight, Menu, Plus, Minus, CreditCard, QrCode, ShieldCheck, Truck, RotateCcw, BookOpen, Trophy, Target, Eye, ArrowUpRight, MapPin, Clock, Users, TrendingUp, Zap, Gift, ChevronDown, Check, Info, Settings, LogIn } from 'lucide-react'
import AdminDashboard from './components/AdminDashboard'
import { useFirebase } from './components/FirebaseProvider'
import {
  createOrderWithImpactInFirestore,
  fetchCategoriesFromFirestore,
  fetchImpactFromFirestore,
  fetchProductsFromFirestore,
  type CategoryRecord,
  type ImpactStats,
  type ProductRecord,
} from './lib/firestoreService'

// Types
type Product = ProductRecord

type CartItem = Product & { quantity: number }
type View = 'home' | 'marketplace' | 'product' | 'impact' | 'kids' | 'about' | 'legal' | 'admin'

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
  const [lang, setLang] = useState<Lang>('EN')
  const [currency, setCurrency] = useState<CurrencyCode>('THB')
  const [view, setView] = useState<View>('home')
  const [category, setCategory] = useState('all')
  const [search, setSearch] = useState('')
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<CategoryRecord[]>([])
  const [cart, setCart] = useState<CartItem[]>([])
  const [cartOpen, setCartOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [showCurrency, setShowCurrency] = useState(false)
  const [showLang, setShowLang] = useState(false)
  const [impact, setImpact] = useState<ImpactStats | null>(null)
  const [quizIdx, setQuizIdx] = useState(0)
  const [quizScore, setQuizScore] = useState(0)
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null)
  const [kidsTab, setKidsTab] = useState<'quiz' | 'badges' | 'missions'>('quiz')
  const [checkoutStep, setCheckoutStep] = useState<'cart' | 'details' | 'payment' | 'success'>('cart')
  const [email, setEmail] = useState('')
  const [country, setCountry] = useState('Thailand')
  const [showPromptPay, setShowPromptPay] = useState(false)
  const [promptPayData, setPromptPayData] = useState<any>(null)
  const [toasts, setToasts] = useState<string[]>([])
  const [legalTab, setLegalTab] = useState<'privacy' | 'terms'>('privacy')
  const t = translations[lang]

  const marketplaceRef = useRef<HTMLDivElement>(null)

  const toast = (msg: string) => {
    setToasts(prev => [...prev, msg])
    setTimeout(() => setToasts(prev => prev.slice(1)), 3000)
  }

  const loadStorefrontData = useCallback(async () => {
    try {
      const [prods, cats, imp] = await Promise.all([
        fetchProductsFromFirestore(),
        fetchCategoriesFromFirestore(),
        fetchImpactFromFirestore(),
      ])
      setProducts(prods)
      setCategories(cats)
      setImpact(imp)
    } catch {
      // Errors reported via handleFirestoreError
    }
  }, [])

  // Fetch data from Firestore
  useEffect(() => {
    void loadStorefrontData()
  }, [loadStorefrontData])

  useEffect(() => {
    if (user?.email && !email) {
      setEmail(user.email)
    }
  }, [user, email])

  // Sync Shopify storefront currency: when currency changes, re-render prices everywhere
  useEffect(() => {
    // Persist selection for checkout reconciliation
    localStorage.setItem('rosette_currency', currency)
  }, [currency])

  const filtered = products.filter(p => {
    const matchCat = category === 'all' || p.category === category
    const q = search.toLowerCase()
    const matchSearch = !q || p.title_en.toLowerCase().includes(q) || p.title_th.includes(q) || p.description_en.toLowerCase().includes(q)
    return matchCat && matchSearch
  })

  const addToBag = (p: Product) => {
    setCart(prev => {
      const ex = prev.find(i => i.id === p.id)
      if (ex) return prev.map(i => i.id === p.id ? { ...i, quantity: i.quantity + 1 } : i)
      return [...prev, { ...p, quantity: 1 }]
    })
    setCartOpen(true)
    toast(lang === 'TH' ? `เพิ่ม ${p.title_th} ลงกระเป๋าแล้ว` : lang === 'FR' ? `${p.title_fr} ajouté au panier` : `Added ${p.title_en} to bag`)
  }

  const updateQty = (id: string, delta: number) => {
    setCart(prev => prev.map(i => i.id === id ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i))
  }
  const removeItem = (id: string) => setCart(prev => prev.filter(i => i.id !== id))

  const subtotalTHB = cart.reduce((s, i) => s + i.price_thb * i.quantity, 0)
  const donationTHB = Math.round(subtotalTHB * 0.03)
  const cartCount = cart.reduce((s, i) => s + i.quantity, 0)

  const titleFor = (p: Product) => lang === 'TH' ? p.title_th : lang === 'FR' ? p.title_fr : p.title_en
  const descFor = (p: Product) => lang === 'TH' ? p.description_th : lang === 'FR' ? p.description_fr : p.description_en

  const handleShopifyCheckout = async (paymentMethod: 'shopify' | 'promptpay' = 'shopify') => {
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
    const effectiveEmail = email || activeUser.email || ''
    if (!effectiveEmail) { toast('Please enter email'); return }
    try {
      const order = await createOrderWithImpactInFirestore(activeUser, {
        customer_email: effectiveEmail,
        items: cart.map(c => ({ title_en: c.title_en, quantity: c.quantity, price_thb: c.price_thb, category: c.category })),
        subtotal_thb: subtotalTHB,
        currency,
        shipping_country: country,
        payment_method: paymentMethod,
      })
      setCheckoutStep('success')
      // Generate PDF receipt
      setTimeout(() => generateReceiptPDF({ ...order, items: cart.map(c => ({ ...c, title_en: titleFor(c) })), subtotal_thb: subtotalTHB, total_thb: subtotalTHB, currency }, lang), 800)
      // Refresh impact from Firestore
      fetchImpactFromFirestore().then(setImpact).catch(() => { })
      toast(lang === 'TH' ? 'สั่งซื้อสำเร็จ! ใบเสร็จ PDF กำลังดาวน์โหลด' : lang === 'FR' ? 'Commande réussie ! Reçu PDF en téléchargement' : 'Order confirmed! PDF receipt downloading')
    } catch {
      toast('Checkout failed - please try again')
    }
  }

  const handlePromptPay = async () => {
    const res = await fetch('/api/promptpay', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount: subtotalTHB, currency }) })
    const data = await res.json()
    setPromptPayData(data)
    setShowPromptPay(true)
  }

  const scrollToMarketplace = () => {
    setView('marketplace')
    setTimeout(() => marketplaceRef.current?.scrollIntoView({ behavior: 'smooth' }), 100)
  }

  const quizzes = [
    { q: lang === 'TH' ? 'เสือดาวอาศัยอยู่ที่ไหนมากที่สุด?' : lang === 'FR' ? 'Où vivent principalement les léopards ?' : 'Where do leopards primarily live?', options: lang === 'TH' ? ['ทะเลทราย', 'ป่าและทุ่งหญ้าแอฟริกา/เอเชีย', 'ขั้วโลกเหนือ', 'มหาสมุทร'] : lang === 'FR' ? ['Désert', 'Forêts et savanes Afrique/Asie', 'Pôle Nord', 'Océan'] : ['Desert', 'Forests & savannas of Africa/Asia', 'North Pole', 'Ocean'], correct: 1, explanation: lang === 'TH' ? 'เสือดาวอาศัยในป่า ทุ่งหญ้า และภูเขาทั่วแอฟริกาและเอเชีย' : lang === 'FR' ? 'Les léopards vivent dans les forêts, savanes et montagnes d’Afrique et d’Asie.' : 'Leopards thrive in forests, savannas and mountains across Africa and Asia.', points: 50 },
    { q: lang === 'TH' ? 'ลายจุดของเสือดาวเรียกว่าอะไร?' : lang === 'FR' ? 'Comment appelle-t-on les taches du léopard ?' : 'What are leopard spots called?', options: ['Stripes', 'Rosettes', 'Dots', 'Stars'], correct: 1, explanation: 'Rosettes — like our name! Each pattern is unique, like fingerprints.', points: 50 },
    { q: lang === 'TH' ? 'เสือดาววิ่งเร็วแค่ไหน?' : lang === 'FR' ? 'À quelle vitesse court un léopard ?' : 'How fast can a leopard run?', options: ['20 km/h', '58 km/h', '120 km/h', '10 km/h'], correct: 1, explanation: 'Up to 58 km/h — and they can leap 6 meters horizontally!', points: 50 },
  ]
  const currentQuiz = quizzes[quizIdx % quizzes.length]

  return (
    <div className="min-h-screen bg-[#FFFBF0] text-[#0F3D2E] selection:bg-[#C9A86A]/30">
      {/* SEO Meta injected via head */}
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500;600;700&family=Plus+Jakarta+Sans:wght@300;400;500;600;700&family=Instrument+Serif:ital@0;1&display=swap');`}</style>

      {/* Top announcement bar */}
      <div className="leopard-gradient text-[#FFF8E7] text-[11px] tracking-[0.18em] font-medium text-center py-2.5 px-4 flex items-center justify-center gap-3">
        <span className="hidden sm:inline opacity-80">✦</span>
        <span>{lang === 'TH' ? 'ส่งฟรีทั่วโลกเมื่อซื้อครบ 5,000 บาท • 3% เพื่อการอนุรักษ์เสือดาว' : lang === 'FR' ? 'Livraison gratuite dès 120€ • 3% pour la préservation du léopard' : 'Complimentary global shipping over $140 • 3% to Leopard Preservation Fund'}</span>
        <span className="hidden sm:inline opacity-80">✦</span>
      </div>

      {/* Glass Navigation */}
      <header className="sticky top-0 z-40 glass border-b border-[#C9A86A]/15">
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
            <nav className="hidden lg:flex items-center gap-1 bg-white/60 backdrop-blur-xl rounded-full p-1 border border-[#C9A86A]/15" aria-label="Main">
              {[
                { id: 'marketplace', label: t.nav.marketplace },
                { id: 'impact', label: t.nav.impact },
                { id: 'kids', label: t.nav.kids },
                { id: 'about', label: t.nav.about },
              ].map(item => (
                <button
                  key={item.id}
                  onClick={() => setView(item.id as View)}
                  className={`px-5 py-2 rounded-full text-[13px] font-medium tracking-wide transition-all ${view === item.id ? 'bg-[#0F3D2E] text-white shadow-md' : 'text-[#0F3D2E]/70 hover:text-[#0F3D2E] hover:bg-white'}`}
                >
                  {item.label}
                </button>
              ))}
            </nav>

            {/* Actions */}
            <div className="flex items-center gap-1.5 sm:gap-2">
              {/* Language */}
              <div className="relative">
                <button onClick={() => setShowLang(!showLang)} className="flex items-center gap-1.5 px-2.5 sm:px-3 py-2 rounded-full bg-white border border-[#C9A86A]/20 text-xs font-semibold tracking-widest hover:bg-[#FFFBF0] transition" aria-label="Select language" aria-expanded={showLang}>
                  <Globe size={14} className="text-[#C9A86A]" /> {lang} <ChevronDown size={12} className={`transition ${showLang ? 'rotate-180' : ''}`} />
                </button>
                {showLang && (
                  <div className="absolute right-0 mt-2 w-44 glass-card rounded-2xl p-2 shadow-xl z-50">
                    {(['EN', 'TH', 'FR'] as Lang[]).map(l => (
                      <button key={l} onClick={() => { setLang(l); setShowLang(false) }} className={`w-full text-left px-3 py-2.5 rounded-xl text-sm flex items-center justify-between ${lang === l ? 'bg-[#0F3D2E] text-white' : 'hover:bg-[#FFF8E8]'}`}>
                        <span>{l === 'EN' ? '🇬🇧 English' : l === 'TH' ? '🇹🇭 ไทย' : '🇫🇷 Français'}</span>{lang === l && <Check size={14} />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Currency - Shopify synced */}
              <div className="relative hidden sm:block">
                <button onClick={() => setShowCurrency(!showCurrency)} className="flex items-center gap-1.5 px-3 py-2 rounded-full bg-white border border-[#C9A86A]/20 text-xs font-semibold hover:bg-[#FFFBF0] transition" aria-label="Select currency" aria-expanded={showCurrency}>
                  {currencies[currency].symbol} {currency} <ChevronDown size={12} className={`transition ${showCurrency ? 'rotate-180' : ''}`} />
                </button>
                {showCurrency && (
                  <div className="absolute right-0 mt-2 w-[280px] glass-card rounded-2xl p-2 shadow-xl z-50 max-h-[360px] overflow-auto">
                    <div className="text-[10px] tracking-[0.16em] text-[#8B7355] px-3 py-2 font-semibold">SHOPIFY STOREFRONT CURRENCY • SYNCED TO CHECKOUT</div>
                    <div className="grid grid-cols-2 gap-1">
                      {(Object.keys(currencies) as CurrencyCode[]).map(code => (
                        <button key={code} onClick={() => { setCurrency(code); setShowCurrency(false); toast(`Currency → ${code} • Checkout will charge in ${code}`) }} className={`text-left px-3 py-2.5 rounded-xl text-xs flex flex-col ${currency === code ? 'bg-[#0F3D2E] text-white' : 'hover:bg-[#FFF8E8] border border-transparent hover:border-[#C9A86A]/20'}`}>
                          <span className="font-bold">{currencies[code].symbol} {code}</span>
                          <span className={`text-[10px] ${currency === code ? 'text-white/70' : 'text-[#8B7355]'}`}>{currencies[code].name}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Search */}
              <div className="hidden md:flex items-center gap-2 bg-white border border-[#C9A86A]/20 rounded-full px-3 py-2 focus-within:border-[#C9A86A] focus-within:ring-2 focus-within:ring-[#C9A86A]/20 transition">
                <Search size={14} className="text-[#8B7355]" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder={lang === 'TH' ? 'ค้นหา...' : lang === 'FR' ? 'Rechercher...' : 'Search atelier...'} className="bg-transparent outline-none text-xs w-28 lg:w-36 placeholder:text-[#8B7355]/60" aria-label="Search products" />
              </div>

              {/* Admin */}
              <button onClick={() => setView('admin')} className={`hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-full border text-xs font-semibold transition ${view==='admin' ? 'bg-[#0F3D2E] text-white border-[#0F3D2E]' : 'bg-white border-[#C9A86A]/20 hover:bg-[#FFFBF0]'}`} aria-label="Admin dashboard">
                <Settings size={14} className={view==='admin' ? 'text-white' : 'text-[#C9A86A]'} /> Admin
              </button>
              {/* Bag */}
              <button onClick={() => setCartOpen(true)} className="relative flex items-center gap-2 bg-[#0F3D2E] text-white rounded-full pl-3 pr-1 py-1 hover:bg-[#143D2F] transition shadow-md" aria-label={`Shopping bag, ${cartCount} items`}>
                <span className="text-xs font-semibold tracking-wide hidden sm:inline">{t.nav.bag}</span>
                <span className="bg-[#C9A86A] text-[#0F3D2E] rounded-full w-7 h-7 flex items-center justify-center relative">
                  <ShoppingBag size={14} />
                  {cartCount > 0 && <span className="absolute -top-1 -right-1 bg-white text-[#0F3D2E] text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center border border-[#C9A86A]">{cartCount}</span>}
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

      {/* Sticky Category Bar - Global Top Categories */}
      <div className="sticky top-[68px] z-30 glass border-b border-[#C9A86A]/10 backdrop-blur-xl">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 py-3 overflow-x-auto scrollbar-none" style={{ scrollbarWidth: 'none' }}>
            <span className="hidden sm:flex items-center gap-2 text-[10px] tracking-[0.16em] font-semibold text-[#8B7355] shrink-0 pr-2 border-r border-[#C9A86A]/20 mr-1">
              <Sparkles size={12} className="text-[#C9A86A]" /> ATELIERS
            </span>
            {(categories.length ? categories : Object.keys(CATEGORY_META).map(k => ({ slug: k, label_en: t.categories[k as keyof typeof t.categories] || k }))).map(c => {
              const slug = (c as any).slug || c
              const label = lang === 'TH' ? (t.categories as any)[slug] || (c as any).label_en : lang === 'FR' ? (t.categories as any)[slug] || (c as any).label_en : (c as any).label_en || (t.categories as any)[slug]
              const meta = CATEGORY_META[slug] || CATEGORY_META.all
              const active = category === slug
              return (
                <button
                  key={slug}
                  onClick={() => { setCategory(slug); setView('marketplace') }}
                  className={`shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-xs font-medium tracking-wide border transition-all ${active ? 'bg-[#0F3D2E] text-white border-[#0F3D2E] shadow-md' : 'bg-white text-[#0F3D2E] border-[#C9A86A]/20 hover:border-[#C9A86A] hover:bg-[#FFFBF0]'}`}
                  aria-pressed={active}
                  aria-label={`Filter by ${label}`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] ${active ? 'bg-white/15 text-white' : 'bg-[#FFFBF0] border border-[#C9A86A]/20'}`}>{meta.icon}</span>
                  {label}
                </button>
              )
            })}
            <span className="ml-auto hidden md:flex items-center gap-2 text-[11px] text-[#8B7355] shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" /> {filtered.length} {lang === 'TH' ? 'ชิ้น' : lang === 'FR' ? 'pièces' : 'pieces'} • {lang === 'TH' ? 'ส่งฟรี' : lang === 'FR' ? 'Livraison offerte' : 'Free shipping'}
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

                {/* Hero visual - liquid glass card */}
                <div className="relative">
                  <div className="glass rounded-[32px] p-3 shadow-2xl">
                    <div className="bg-[#FFFBF0] rounded-[24px] overflow-hidden">
                      <div className="relative aspect-[4/3] overflow-hidden">
                        <img src="https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&q=80" alt="Leopard print luxury" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/40 via-transparent to-transparent" />
                        <div className="absolute bottom-3 left-3 right-3 glass rounded-2xl p-3 flex items-center justify-between">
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
                        <h3 className="font-display text-xl font-medium mt-2">The Jaipur Leopard Coat</h3>
                        <p className="text-xs text-[#8B7355] mt-1 leading-5">Hand-block printed silk • Natural dyes • Limited 120 pieces</p>
                        <div className="flex items-center justify-between mt-4">
                          <span className="font-semibold text-[#0F3D2E]">{formatPrice(8900, currency)}</span>
                          <button onClick={scrollToMarketplace} className="bg-[#0F3D2E] text-white px-4 py-2 rounded-full text-xs font-semibold hover:bg-[#1A5C45] transition">Shop Now</button>
                        </div>
                      </div>
                    </div>
                  </div>
                  {/* Floating badges */}
                  <div className="absolute -top-2 -right-2 bg-white rounded-2xl shadow-xl px-4 py-3 border border-[#C9A86A]/20 hidden sm:flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center"><Leaf size={16} className="text-emerald-700" /></div>
                    <div><div className="text-xs font-bold">3% Donated</div><div className="text-[10px] text-[#8B7355]">Every purchase</div></div>
                  </div>
                  <div className="absolute -bottom-4 -left-4 bg-[#0F3D2E] text-white rounded-2xl shadow-xl px-4 py-3 hidden sm:flex items-center gap-3">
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
                {lang === 'TH' ? 'คอลเลกชันเด่น' : lang === 'FR' ? 'Sélection Maison' : 'Maison Selection'}
              </h2>
              <button onClick={scrollToMarketplace} className="text-xs font-semibold tracking-[0.14em] text-[#0F3D2E] flex items-center gap-1 hover:gap-2 transition-all">
                {lang === 'TH' ? 'ดูทั้งหมด' : lang === 'FR' ? 'Tout voir' : 'View All'} <ChevronRight size={14} />
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {products.slice(0, 4).map(p => (
                <div key={p.id} onClick={() => { setSelectedProduct(p); setView('product') }} className="group cursor-pointer">
                  <div className="relative aspect-[4/5] rounded-[20px] overflow-hidden bg-[#FFF8E8] border border-[#C9A86A]/15">
                    <img src={p.image} alt={titleFor(p)} className="w-full h-full object-cover group-hover:scale-105 transition duration-700" loading="lazy" />
                    {p.badge && <span className="absolute top-3 left-3 bg-[#C9A86A] text-[#0F3D2E] text-[10px] font-bold tracking-widest px-2.5 py-1 rounded-full">{p.badge}</span>}
                    <button onClick={(e) => { e.stopPropagation(); addToBag(p) }} className="absolute bottom-3 right-3 w-9 h-9 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-[#0F3D2E] hover:text-white transition opacity-0 group-hover:opacity-100" aria-label={`Add ${titleFor(p)} to bag`}>
                      <Plus size={16} />
                    </button>
                  </div>
                  <div className="pt-3">
                    <div className="text-[10px] tracking-[0.14em] text-[#8B7355] font-medium">{p.origin}</div>
                    <div className="text-sm font-medium leading-tight mt-1 line-clamp-1">{titleFor(p)}</div>
                    <div className="text-sm font-semibold mt-1">{formatPrice(p.price_thb, currency)}</div>
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Impact teaser */}
          <section className="bg-[#0F3D2E] text-[#FFF8E7] relative overflow-hidden">
            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23C9A86A' fill-opacity='0.3'%3E%3Ccircle cx='20' cy='20' r='1.5'/%3E%3C/g%3E%3C/svg%3E")` }} />
            <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid md:grid-cols-3 gap-8">
              {[
                { icon: Heart, title: lang === 'TH' ? 'ปกป้องเสือดาว' : lang === 'FR' ? 'Protéger les Léopards' : 'Protect Leopards', desc: lang === 'TH' ? '3% ของทุกยอดขายสนับสนุนการลาดตระเวนต่อต้านการลักลอบล่าสัตว์' : lang === 'FR' ? '3% de chaque vente finance les patrouilles anti-braconnage' : '3% of every sale funds anti-poaching patrols' },
                { icon: Users, title: lang === 'TH' ? 'สนับสนุนช่างฝีมือ' : lang === 'FR' ? 'Soutenir les Artisans' : 'Support Artisans', desc: lang === 'TH' ? 'ค่าจ้างที่เป็นธรรมสำหรับ 47 อะเทลิเยร์ทั่วโลก' : lang === 'FR' ? 'Salaires équitables pour 47 ateliers mondiaux' : 'Fair wages for 47 ateliers worldwide' },
                { icon: Leaf, title: lang === 'TH' ? 'ฟื้นฟูถิ่นอาศัย' : lang === 'FR' ? 'Restaurer l’Habitat' : 'Restore Habitat', desc: lang === 'TH' ? '3,420 เฮกตาร์ที่ได้รับการปกป้องและฟื้นฟู' : lang === 'FR' ? '3 420 hectares protégés et restaurés' : '3,420 hectares protected & restored' },
              ].map(card => (
                <div key={card.title} className="glass-dark rounded-[20px] p-6">
                  <card.icon className="text-[#C9A86A]" size={22} />
                  <h3 className="font-display text-lg font-medium mt-3">{card.title}</h3>
                  <p className="text-sm text-white/70 mt-2 leading-6">{card.desc}</p>
                </div>
              ))}
            </div>
          </section>
        </>
      )}

      {/* MARKETPLACE */}
      {(view === 'marketplace' || view === 'home') && (
        <section ref={marketplaceRef} className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {view === 'marketplace' && (
            <div className="mb-6">
              <h1 className="font-display text-3xl font-medium">{t.nav.marketplace}</h1>
              <p className="text-sm text-[#8B7355] mt-1">{filtered.length} {lang === 'TH' ? 'ชิ้นงาน' : lang === 'FR' ? 'pièces' : 'atelier pieces'} • {lang === 'TH' ? 'ราคาอัปเดตตามสกุลเงินที่เลือก' : lang === 'FR' ? 'Prix synchronisés avec la devise' : 'Prices synced to selected currency'}</p>
            </div>
          )}
          {view === 'home' && (
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-2xl font-medium">{lang === 'TH' ? 'บาซาร์ทั้งหมด' : lang === 'FR' ? 'Le Bazar Complet' : 'The Full Bazaar'}</h2>
              <button onClick={() => setView('marketplace')} className="hidden sm:flex items-center gap-2 text-xs font-semibold tracking-widest border border-[#C9A86A]/30 rounded-full px-4 py-2 hover:bg-white transition">
                {lang === 'TH' ? 'เรียกดูทั้งหมด' : lang === 'FR' ? 'Parcourir tout' : 'Browse All'} <ChevronRight size={14} />
              </button>
            </div>
          )}

          {/* Filters row */}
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
            <div className="ml-auto flex items-center gap-2 text-[11px] text-[#8B7355] bg-white border border-[#C9A86A]/15 rounded-full px-3 py-2">
              <span className="w-2 h-2 rounded-full bg-[#C9A86A] animate-pulse" />
              {lang === 'TH' ? 'สกุลเงิน' : lang === 'FR' ? 'Devise' : 'Currency'}: <span className="font-bold text-[#0F3D2E]">{currency} • {currencies[currency].symbol}</span> • Shopify Synced ✓
            </div>
          </div>

          {/* Product Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
            {(view === 'home' ? filtered.slice(0, 8) : filtered).map(p => (
              <article key={p.id} className="group bg-white rounded-[20px] overflow-hidden border border-[#C9A86A]/12 hover:border-[#C9A86A]/30 hover:shadow-xl hover:shadow-[#0F3D2E]/5 transition-all duration-300 flex flex-col">
                <button onClick={() => { setSelectedProduct(p); setView('product') }} className="relative aspect-[4/5] overflow-hidden bg-[#FFF8E8] text-left w-full" aria-label={`View ${titleFor(p)}`}>
                  <img src={p.image} alt={titleFor(p)} className="w-full h-full object-cover group-hover:scale-[1.04] transition duration-700" loading="lazy" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0F3D2E]/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                  {p.badge && <span className="absolute top-3 left-3 bg-[#0F3D2E] text-[#C9A86A] text-[10px] font-bold tracking-[0.12em] px-2.5 py-1 rounded-full">{p.badge}</span>}
                  {p.stock < 5 && p.stock > 0 && <span className="absolute top-3 right-3 bg-amber-500 text-white text-[10px] font-bold px-2 py-1 rounded-full">{lang === 'TH' ? `เหลือ ${p.stock} ชิ้น` : lang === 'FR' ? `Plus que ${p.stock}` : `Only ${p.stock} left`}</span>}
                  {p.stock === 0 && <span className="absolute inset-0 bg-white/70 backdrop-blur-sm flex items-center justify-center text-xs font-bold tracking-widest">{t.product.soldOut}</span>}
                  <span className="absolute bottom-3 left-3 bg-white/90 backdrop-blur-md text-[#0F3D2E] text-[10px] font-semibold px-2.5 py-1 rounded-full border border-[#C9A86A]/20 flex items-center gap-1">
                    <Eye size={10} /> {t.product.view}
                  </span>
                </button>
                <div className="p-3.5 sm:p-4 flex flex-col flex-1">
                  <div className="flex items-center gap-1.5 text-[10px] tracking-[0.12em] text-[#8B7355] font-medium">
                    <span className="w-1 h-1 rounded-full bg-[#C9A86A]" /> {p.origin} • {p.category}
                  </div>
                  <h3 className="font-medium text-[13px] leading-5 mt-1.5 line-clamp-2 min-h-[40px]">{titleFor(p)}</h3>
                  <p className="text-[11px] text-[#8B7355] mt-1 line-clamp-2 leading-4 hidden sm:block">{descFor(p).slice(0, 90)}…</p>
                  <div className="flex items-center justify-between mt-3 pt-3 border-t border-[#C9A86A]/10">
                    <div>
                      <div className="text-[11px] text-[#8B7355] line-through hidden sm:block">{formatPrice(p.price_thb * 1.2, currency)}</div>
                      <div className="font-semibold text-[15px] text-[#0F3D2E]">{formatPrice(p.price_thb, currency)}</div>
                      <div className="text-[10px] text-emerald-700 font-medium flex items-center gap-1"><Leaf size={10} /> {t.product.impact}</div>
                    </div>
                    <button
                      onClick={() => addToBag(p)}
                      disabled={p.stock === 0}
                      className="bg-[#0F3D2E] text-white rounded-full px-4 py-2.5 text-xs font-semibold hover:bg-[#1A5C45] disabled:opacity-40 disabled:cursor-not-allowed transition flex items-center gap-1.5 shadow-md hover:shadow-lg active:scale-95"
                      aria-label={t.product.addToBag}
                    >
                      <ShoppingBag size={14} /> <span className="hidden sm:inline">{t.product.addToBag}</span><span className="sm:hidden">Add</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
          {filtered.length === 0 && (
            <div className="text-center py-16 glass-card rounded-[24px] mt-6">
              <Search size={32} className="mx-auto text-[#C9A86A]/50" />
              <p className="text-sm text-[#8B7355] mt-3">{lang === 'TH' ? 'ไม่พบสินค้า' : lang === 'FR' ? 'Aucun produit trouvé' : 'No pieces found'}</p>
              <button onClick={() => { setSearch(''); setCategory('all') }} className="mt-4 text-xs font-semibold bg-[#0F3D2E] text-white px-5 py-2 rounded-full">Clear filters</button>
            </div>
          )}
        </section>
      )}

      {/* PRODUCT DETAIL */}
      {view === 'product' && selectedProduct && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <button onClick={() => setView('marketplace')} className="flex items-center gap-2 text-xs font-medium text-[#8B7355] hover:text-[#0F3D2E] mb-4">
            ← {lang === 'TH' ? 'กลับไปยังตลาด' : lang === 'FR' ? 'Retour au marché' : 'Back to Marketplace'}
          </button>
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="aspect-[4/5] rounded-[24px] overflow-hidden bg-[#FFF8E8] border border-[#C9A86A]/15">
                <img src={selectedProduct.image} alt={titleFor(selectedProduct)} className="w-full h-full object-cover" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                {(selectedProduct.images || [selectedProduct.image, selectedProduct.image, selectedProduct.image]).slice(0, 3).map((img, i) => (
                  <div key={i} className="aspect-square rounded-2xl overflow-hidden bg-[#FFF8E8] border border-[#C9A86A]/15">
                    <img src={img} alt="" className="w-full h-full object-cover" />
                  </div>
                ))}
              </div>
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
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> {lang === 'TH' ? 'ราคารวมภาษีแล้ว • สกุลเงินซิงค์กับ Shopify' : lang === 'FR' ? 'TVA incluse • Devise synchronisée Shopify' : 'Tax included • Currency synced to Shopify checkout'} • {currencies[currency].name}
                </div>
                <div className="mt-3 flex items-center gap-2 text-xs bg-[#0F3D2E] text-[#C9A86A] rounded-full px-3 py-2 w-fit">
                  <Leaf size={12} /> {formatPrice(Math.round(selectedProduct.price_thb * 0.03), currency)} {lang === 'TH' ? 'บริจาคเพื่อเสือดาว' : lang === 'FR' ? 'reversés au Fonds Léopard' : 'goes to Leopard Fund'}
                </div>
              </div>
              <p className="text-sm leading-7 text-[#0F3D2E]/80 mt-6">{descFor(selectedProduct)}</p>

              <div className="mt-6 space-y-3">
                <button
                  onClick={() => addToBag(selectedProduct)}
                  className="w-full bg-[#0F3D2E] text-white rounded-full py-4 font-semibold text-sm tracking-wide hover:bg-[#1A5C45] transition shadow-lg flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <ShoppingBag size={18} /> {t.product.addToBag} — {formatPrice(selectedProduct.price_thb, currency)}
                </button>
                <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><Truck size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">{lang === 'TH' ? 'ส่งฟรี' : lang === 'FR' ? 'Livraison gratuite' : 'Free Shipping'}</div><div className="text-[#8B7355]">2-4 days</div></div>
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><RotateCcw size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">{lang === 'TH' ? 'คืนฟรี' : lang === 'FR' ? 'Retours gratuits' : 'Free Returns'}</div><div className="text-[#8B7355]">30 days</div></div>
                  <div className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3"><ShieldCheck size={16} className="mx-auto text-[#C9A86A]" /><div className="font-semibold mt-1">Authentic</div><div className="text-[#8B7355]">Verified</div></div>
                </div>
                <div className="glass rounded-2xl p-4 flex items-start gap-3">
                  <Info size={16} className="text-[#C9A86A] mt-0.5 shrink-0" />
                  <div className="text-xs leading-5 text-[#0F3D2E]/70">
                    <span className="font-semibold text-[#0F3D2E]">Shopify Checkout:</span> {lang === 'TH' ? 'ราคาที่ชำระจะตรงกับสกุลเงินที่เลือกด้านบน การบริจาค 3% จะถูกบันทึกอัตโนมัติ' : lang === 'FR' ? 'Le prix au paiement correspond à la devise sélectionnée. Le don de 3% est enregistré automatiquement.' : 'Price at checkout matches your selected currency. 3% donation is auto-recorded to the impact ledger.'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* IMPACT DASHBOARD */}
      {view === 'impact' && (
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
              <h3 className="font-semibold flex items-center gap-2"><TrendingUp size={16} className="text-[#C9A86A]" /> {lang === 'TH' ? 'การบริจาคตามวันที่ (14 วันล่าสุด)' : lang === 'FR' ? 'Dons par date (14 derniers jours)' : 'Donations by Date (Last 14 Days)'}</h3>
              <div className="mt-6 flex items-end gap-1 h-32">
                {(impact?.byDate || Array.from({ length: 14 }, (_, i) => ({ date: `Day ${i + 1}`, amount: Math.floor(Math.random() * 3000 + 500) }))).map((d: any, i: number) => {
                  const max = Math.max(...(impact?.byDate || [{ amount: 3500 }]).map((x: any) => x.amount), 3500)
                  const h = Math.max(8, (d.amount / max) * 100)
                  return (
                    <div key={i} className="flex-1 flex flex-col items-center gap-1">
                      <div className="w-full rounded-t-lg bg-gradient-to-t from-[#0F3D2E] to-[#C9A86A] transition-all hover:opacity-80" style={{ height: `${h}%`, minHeight: 8 }} title={`${d.date}: ${d.amount} THB`} />
                      <span className="text-[8px] text-[#8B7355] hidden sm:block truncate w-full text-center">{d.date.slice(5)}</span>
                    </div>
                  )
                })}
              </div>
              <div className="mt-4 flex items-center gap-4 text-[11px] text-[#8B7355]">
                <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-[#0F3D2E]" /> Donations</span>
                <span className="flex items-center gap-1"><Clock size={12} /> Updated live via Shopify webhooks</span>
              </div>
            </div>

            <div className="space-y-6">
              <div className="glass-card rounded-[20px] p-6">
                <h3 className="font-semibold flex items-center gap-2"><Globe size={16} className="text-[#C9A86A]" /> {lang === 'TH' ? 'ตามประเทศ' : lang === 'FR' ? 'Par pays' : 'By Country'}</h3>
                <div className="mt-4 space-y-3">
                  {(impact?.byCountry || [{ country: 'Thailand', amount: 45200 }, { country: 'France', amount: 32100 }, { country: 'USA', amount: 28900 }, { country: 'Singapore', amount: 18700 }]).slice(0, 5).map((c: any) => (
                    <div key={c.country} className="flex items-center justify-between">
                      <span className="text-sm">{c.country}</span>
                      <span className="text-xs font-semibold bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-2.5 py-1">{c.amount.toLocaleString()} THB</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="glass-card rounded-[20px] p-6">
                <h3 className="font-semibold flex items-center gap-2"><Gift size={16} className="text-[#C9A86A]" /> {lang === 'TH' ? 'ตามหมวดหมู่' : lang === 'FR' ? 'Par catégorie' : 'By Category'}</h3>
                <div className="mt-4 space-y-3">
                  {(impact?.byCategory || [{ category: 'apparel', amount: 38900 }, { category: 'bags', amount: 29800 }, { category: 'shoes', amount: 18200 }]).slice(0, 5).map((c: any) => (
                    <div key={c.category} className="flex items-center justify-between">
                      <span className="text-sm capitalize">{c.category}</span>
                      <span className="text-xs font-semibold bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-2.5 py-1">{c.amount.toLocaleString()} THB</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 glass rounded-[20px] p-6 border border-[#C9A86A]/20">
            <h3 className="font-semibold flex items-center gap-2"><Zap size={16} className="text-[#C9A86A]" /> {lang === 'TH' ? 'ธุรกรรมล่าสุด (บันทึกอัตโนมัติจาก Shopify)' : lang === 'FR' ? 'Transactions récentes (enregistrées via Shopify)' : 'Recent Contributions (Auto-recorded via Shopify)'}</h3>
            <div className="mt-4 grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {(impact?.recent || Array.from({ length: 6 }, (_, i) => ({ id: i, amount_thb: 890 + i * 120, country: ['Thailand', 'France', 'USA'][i % 3], category: ['apparel', 'bags', 'shoes'][i % 3], created_at: new Date(Date.now() - i * 3600000).toISOString() }))).map((r: any) => (
                <div key={r.id || r.order_id} className="bg-white rounded-2xl p-4 border border-[#C9A86A]/10 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-semibold">{r.country} • {r.category}</div>
                    <div className="text-[11px] text-[#8B7355]">{new Date(r.created_at).toLocaleDateString()} • Shopify ✓</div>
                  </div>
                  <span className="text-sm font-bold text-emerald-700">+{r.amount_thb} THB</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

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
                  <span className="bg-[#C9A86A] text-[#0F3D2E] rounded-full px-3 py-1.5 text-xs font-bold flex items-center gap-1"><Trophy size={12} /> {quizScore} pts</span>
                  <span className="bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs font-medium">Level 3 Explorer</span>
                </div>
              </div>
              <img src="https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9?w=400&q=80" alt="Kids safari" className="w-full lg:w-72 h-48 object-cover rounded-[20px] border-2 border-white/20" />
            </div>
          </div>

          <div className="flex gap-2 mt-6 bg-white rounded-full p-1.5 w-fit border border-[#C9A86A]/15">
            {[
              { id: 'quiz', label: t.kids.quiz, icon: BookOpen },
              { id: 'badges', label: t.kids.badges, icon: Award },
              { id: 'missions', label: t.kids.missions, icon: Target },
            ].map(tab => (
              <button key={tab.id} onClick={() => setKidsTab(tab.id as any)} className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-semibold transition ${kidsTab === tab.id ? 'bg-[#0F3D2E] text-white shadow-md' : 'text-[#0F3D2E]/60 hover:text-[#0F3D2E]'}`}>
                <tab.icon size={14} /> {tab.label}
              </button>
            ))}
          </div>

          {kidsTab === 'quiz' && (
            <div className="mt-6 grid lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 glass-card rounded-[24px] p-6 sm:p-8">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] tracking-[0.14em] font-bold text-[#C9A86A]">QUESTION {quizIdx + 1} • 50 PTS</span>
                  <span className="text-xs bg-[#FFF8E8] border border-[#C9A86A]/20 rounded-full px-3 py-1">Score: {quizScore}</span>
                </div>
                <h3 className="font-display text-xl font-medium mt-4">{currentQuiz.q}</h3>
                <div className="grid gap-3 mt-6">
                  {currentQuiz.options.map((opt: string, i: number) => {
                    const isSelected = quizAnswered === i
                    const isCorrect = currentQuiz.correct === i
                    const showResult = quizAnswered !== null
                    return (
                      <button
                        key={i}
                        onClick={() => {
                          if (quizAnswered !== null) return
                          setQuizAnswered(i)
                          if (i === currentQuiz.correct) setQuizScore(s => s + currentQuiz.points)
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
                    <p className="text-xs font-semibold text-[#0F3D2E]">{quizAnswered === currentQuiz.correct ? '✓ Correct!' : '✗ Not quite'} — {currentQuiz.explanation}</p>
                    <button onClick={() => { setQuizIdx(i => i + 1); setQuizAnswered(null) }} className="mt-3 bg-[#0F3D2E] text-white px-5 py-2 rounded-full text-xs font-semibold">Next Question →</button>
                  </div>
                )}
              </div>
              <div className="glass rounded-[24px] p-6 bg-gradient-to-br from-[#FFF8E8] to-white border border-[#C9A86A]/20">
                <h4 className="font-semibold flex items-center gap-2"><Trophy size={16} className="text-[#C9A86A]" /> Your Progress</h4>
                <div className="mt-4 space-y-3">
                  <div className="flex justify-between text-xs"><span>Explorer Level</span><span className="font-bold">3 / 5</span></div>
                  <div className="h-2 bg-[#C9A86A]/20 rounded-full overflow-hidden"><div className="h-full bg-[#C9A86A] rounded-full" style={{ width: '60%' }} /></div>
                  <div className="grid grid-cols-3 gap-2 pt-2">
                    {['🐆', '🌿', '⭐'].map(e => <div key={e} className="bg-white border border-[#C9A86A]/15 rounded-2xl p-3 text-center text-xl">{e}</div>)}
                  </div>
                  <button onClick={() => setKidsTab('badges')} className="w-full mt-2 bg-white border border-[#C9A86A]/20 rounded-full py-2.5 text-xs font-semibold flex items-center justify-center gap-2"><Award size={14} /> View Badges</button>
                </div>
              </div>
            </div>
          )}

          {kidsTab === 'badges' && (
            <div className="mt-6 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
              {[
                { name: 'Leopard Spotter', icon: '🐆', rarity: 'Common', earned: true, desc: 'Complete first quiz' },
                { name: 'Jungle Guardian', icon: '🌿', rarity: 'Rare', earned: true, desc: 'Learn 5 facts' },
                { name: 'Rosette Master', icon: '✦', rarity: 'Epic', earned: false, desc: 'Score 500 points' },
                { name: 'Wild Protector', icon: '🛡️', rarity: 'Legendary', earned: false, desc: 'Complete all missions' },
                { name: 'Night Prowler', icon: '🌙', rarity: 'Rare', earned: true, desc: 'Night quiz streak' },
                { name: 'Conservation Hero', icon: '💚', rarity: 'Epic', earned: false, desc: 'Donate via parents' },
              ].map(b => (
                <div key={b.name} className={`rounded-[20px] p-5 border-2 text-center ${b.earned ? 'bg-white border-[#C9A86A] shadow-md' : 'bg-white/60 border-[#C9A86A]/15 opacity-70'}`}>
                  <div className="text-3xl">{b.icon}</div>
                  <div className="font-semibold text-sm mt-2">{b.name}</div>
                  <div className={`text-[10px] font-bold tracking-widest mt-1 px-2 py-0.5 rounded-full inline-block ${b.rarity === 'Legendary' ? 'bg-amber-500 text-white' : b.rarity === 'Epic' ? 'bg-purple-500 text-white' : b.rarity === 'Rare' ? 'bg-blue-500 text-white' : 'bg-[#C9A86A] text-white'}`}>{b.rarity}</div>
                  <div className="text-[11px] text-[#8B7355] mt-2">{b.desc}</div>
                  {b.earned && <div className="mt-3 text-[11px] font-bold text-emerald-600 flex items-center justify-center gap-1"><Check size={12} /> Earned</div>}
                </div>
              ))}
            </div>
          )}

          {kidsTab === 'missions' && (
            <div className="mt-6 grid md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { title: 'Draw Your Leopard', icon: '🎨', progress: 100, reward: '50 pts + Rosette Badge', desc: 'Create leopard art and share with family' },
                { title: 'Habitat Explorer', icon: '🗺️', progress: 60, reward: '30 pts', desc: 'Learn about 3 leopard habitats' },
                { title: 'Quiz Champion', icon: '🧠', progress: 33, reward: '100 pts + Trophy', desc: 'Answer 10 quizzes correctly' },
              ].map(m => (
                <div key={m.title} className="glass-card rounded-[20px] p-6">
                  <div className="text-2xl">{m.icon}</div>
                  <h4 className="font-semibold mt-2">{m.title}</h4>
                  <p className="text-xs text-[#8B7355] mt-1">{m.desc}</p>
                  <div className="mt-4">
                    <div className="flex justify-between text-[11px] font-medium"><span>Progress</span><span>{m.progress}%</span></div>
                    <div className="h-2 bg-[#C9A86A]/15 rounded-full overflow-hidden mt-1"><div className="h-full bg-[#0F3D2E] rounded-full transition-all" style={{ width: `${m.progress}%` }} /></div>
                  </div>
                  <div className="mt-3 text-[11px] bg-[#FFF8E8] border border-[#C9A86A]/15 rounded-full px-3 py-1.5 inline-flex items-center gap-1"><Gift size={12} className="text-[#C9A86A]" /> {m.reward}</div>
                </div>
              ))}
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
                {lang === 'TH' ? 'โรเซตต์ บาซาร์ ก่อตั้งที่กรุงเทพฯ โดยดีไซเนอร์ชาวฝรั่งเศส-ไทย เราคัดสรรเฉพาะสินค้าลายเสือดาวจากอเตลิเยร์ที่ยั่งยืนทั่วโลก ทุกการซื้อช่วยปกป้องเสือดาวป่าและสนับสนุนช่างฝีมือท้องถิ่น' : lang === 'FR' ? 'Fondée à Bangkok par une designer franco-thaïe, Rosette Bazaar ne propose que des pièces léopard issues d’ateliers durables. Chaque achat protège les léopards sauvages et soutient les artisans locaux.' : 'Founded in Bangkok by a Franco-Thai designer, Rosette Bazaar curates only leopard-print pieces from sustainable ateliers. Every purchase protects wild leopards and supports local artisans.'}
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
              <img src="https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&q=80" alt="Atelier" className="rounded-[24px] w-full aspect-[4/3] object-cover border border-[#C9A86A]/15" />
              <div className="absolute bottom-4 left-4 right-4 glass rounded-2xl p-4 flex items-center gap-3">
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

      {/* LEGAL */}
      {view === 'legal' && (
        <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex gap-2 bg-white border border-[#C9A86A]/15 rounded-full p-1 w-fit">
            <button onClick={() => setLegalTab('privacy')} className={`px-5 py-2 rounded-full text-xs font-semibold ${legalTab === 'privacy' ? 'bg-[#0F3D2E] text-white' : 'text-[#8B7355]'}`}>Privacy Policy</button>
            <button onClick={() => setLegalTab('terms')} className={`px-5 py-2 rounded-full text-xs font-semibold ${legalTab === 'terms' ? 'bg-[#0F3D2E] text-white' : 'text-[#8B7355]'}`}>Terms of Service</button>
          </div>
          <div className="glass-card rounded-[20px] p-6 sm:p-8 mt-6 prose prose-sm max-w-none">
            {legalTab === 'privacy' ? (
              <>
                <h1 className="font-display text-2xl font-semibold">Privacy Policy</h1>
                <p className="text-xs text-[#8B7355]">Last updated: 20 November 2026</p>
                <p className="text-sm leading-6 mt-4">Rosette Bazaar respects your privacy. We collect only what’s needed to fulfill your order via Shopify Checkout, process payments, and record your 3% conservation contribution. We never sell your data. Shopify, Stripe, and PayPal handle payment securely.</p>
                <h3 className="font-semibold mt-6">Data We Collect</h3>
                <ul className="text-sm leading-6 list-disc pl-5 text-[#0F3D2E]/80"><li>Email and shipping address for order fulfillment</li><li>Currency preference (synced to Shopify storefront)</li><li>Anonymized impact ledger entries (country, category, amount)</li></ul>
              </>
            ) : (
              <>
                <h1 className="font-display text-2xl font-semibold">Terms of Service</h1>
                <p className="text-xs text-[#8B7355]">Last updated: 20 November 2026</p>
                <p className="text-sm leading-6 mt-4">By using Rosette Bazaar, you agree to our luxury marketplace terms. All products are curated leopard-print items from verified ateliers. Prices are displayed in your selected currency and charged via Shopify Checkout. 3% of every sale is donated to the Leopard Preservation Fund.</p>
                <h3 className="font-semibold mt-6">Shopify Checkout</h3>
                <p className="text-sm leading-6 text-[#0F3D2E]/80">Checkout is powered by Shopify. By completing a purchase, you also agree to Shopify’s terms. PromptPay QR is available for Thai customers.</p>
              </>
            )}
          </div>
        </section>
      )}

      {/* CART DRAWER - Shopify Checkout Flow */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="absolute inset-0 bg-[#0F3D2E]/30 backdrop-blur-sm" onClick={() => setCartOpen(false)} aria-hidden="true" />
          <div className="relative w-full max-w-[440px] bg-[#FFFBF0] h-full shadow-2xl flex flex-col animate-in slide-in-from-right">
            <div className="flex items-center justify-between p-5 border-b border-[#C9A86A]/15">
              <h2 className="font-display text-xl font-semibold flex items-center gap-2">
                <ShoppingBag size={18} className="text-[#C9A86A]" /> {t.cart.title} <span className="bg-[#0F3D2E] text-white text-xs px-2 py-0.5 rounded-full">{cartCount}</span>
              </h2>
              <button onClick={() => setCartOpen(false)} className="w-8 h-8 rounded-full bg-white border border-[#C9A86A]/20 flex items-center justify-center hover:bg-[#FFF8E8]" aria-label="Close cart"><X size={16} /></button>
            </div>

            {checkoutStep === 'success' ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-16 h-16 rounded-full bg-emerald-100 flex items-center justify-center"><Check size={28} className="text-emerald-600" /></div>
                <h3 className="font-display text-2xl font-semibold mt-4">{lang === 'TH' ? 'ขอบคุณค่ะ!' : lang === 'FR' ? 'Merci !' : 'Thank You!'}</h3>
                <p className="text-sm text-[#8B7355] mt-2 leading-6">{lang === 'TH' ? 'คำสั่งซื้อของคุณได้รับการยืนยันแล้ว ใบเสร็จ PDF กำลังดาวน์โหลด และการบริจาค 3% ถูกบันทึกแล้ว' : lang === 'FR' ? 'Votre commande est confirmée. Reçu PDF en téléchargement et don de 3% enregistré.' : 'Your order is confirmed. PDF receipt downloading and 3% donation recorded.'}</p>
                <div className="mt-6 bg-white border border-[#C9A86A]/15 rounded-2xl p-4 w-full text-left text-xs space-y-2">
                  <div className="flex justify-between"><span className="text-[#8B7355]">Order</span><span className="font-semibold">#RB-{Date.now().toString().slice(-6)}</span></div>
                  <div className="flex justify-between"><span className="text-[#8B7355]">{t.cart.donation}</span><span className="font-semibold text-emerald-700">{formatPrice(donationTHB, currency)}</span></div>
                  <div className="flex justify-between font-bold border-t border-[#C9A86A]/15 pt-2"><span>{t.cart.total}</span><span>{formatPrice(subtotalTHB, currency)}</span></div>
                </div>
                <button onClick={() => { setCart([]); setCartOpen(false); setCheckoutStep('cart'); setView('marketplace') }} className="mt-6 w-full bg-[#0F3D2E] text-white rounded-full py-3 font-semibold text-sm">{t.cart.continue}</button>
              </div>
            ) : cart.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
                <div className="w-20 h-20 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/15 flex items-center justify-center"><ShoppingBag size={28} className="text-[#C9A86A]/50" /></div>
                <p className="text-sm font-medium mt-4">{t.cart.empty}</p>
                <p className="text-xs text-[#8B7355] mt-1">{lang === 'TH' ? 'เพิ่มสินค้าลายเสือดาวสุดหรูลงกระเป๋าของคุณ' : lang === 'FR' ? 'Ajoutez des pièces léopard à votre panier' : 'Add some leopard luxury to your bag'}</p>
                <button onClick={() => { setCartOpen(false); setView('marketplace') }} className="mt-6 bg-[#0F3D2E] text-white rounded-full px-6 py-2.5 text-sm font-semibold">{t.cart.continue}</button>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-auto p-4 space-y-3">
                  {cart.map(item => (
                    <div key={item.id} className="bg-white rounded-2xl p-3 flex gap-3 border border-[#C9A86A]/10">
                      <img src={item.image} alt={titleFor(item)} className="w-20 h-20 rounded-xl object-cover bg-[#FFF8E8]" />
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
                      <label className="block text-xs font-medium">Email *<input value={email} onChange={e => setEmail(e.target.value)} placeholder="you@email.com" className="mt-1 w-full border border-[#C9A86A]/20 rounded-full px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A86A]/30" /></label>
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
                    <div className="text-[11px] text-[#8B7355] flex items-center gap-1"><Info size={12} /> {lang === 'TH' ? 'ราคารวมการบริจาค 3% แล้ว • ชำระผ่าน Shopify' : lang === 'FR' ? '3% inclus • Paiement via Shopify' : '3% donation included • Charged via Shopify'}</div>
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
                <div className="w-48 h-48 bg-gradient-to-br from-[#0F3D2E] to-[#1A5C45] rounded-xl flex flex-col items-center justify-center text-white p-4">
                  <QrCode size={64} className="text-[#C9A86A]" />
                  <div className="text-[10px] tracking-widest mt-2 font-mono break-all">{promptPayData.qrPayload.slice(0, 32)}...</div>
                  <div className="text-xs font-bold mt-2">{formatPrice(subtotalTHB, currency)}</div>
                </div>
              </div>
              <div className="text-[#C9A86A] text-xs font-semibold mt-3">{promptPayData.promptPayId}</div>
              <div className="text-white/70 text-[11px] mt-1">{promptPayData.instructions}</div>
            </div>
            <div className="mt-4 bg-amber-50 border border-amber-200 rounded-2xl p-3 text-xs leading-5">
              <span className="font-bold">Regional add-on:</span> Scan with Bangkok Bank, KBank, SCB, or any Thai banking app. Expires in 15 minutes.
            </div>
            <button onClick={() => { setShowPromptPay(false); void handleShopifyCheckout('promptpay') }} className="w-full mt-4 bg-[#0F3D2E] text-white rounded-full py-3 text-sm font-semibold">I’ve Paid — Confirm Order</button>
          </div>
        </div>
      )}

      {/* Toasts */}
      <div className="fixed bottom-4 right-4 z-50 space-y-2 pointer-events-none">
        {toasts.map((msg, i) => (
          <div key={i} className="bg-[#0F3D2E] text-white px-4 py-3 rounded-full shadow-xl text-sm font-medium flex items-center gap-2 pointer-events-auto">
            <span className="w-6 h-6 rounded-full bg-[#C9A86A] flex items-center justify-center text-[#0F3D2E]"><Check size={12} /></span> {msg}
          </div>
        ))}
      </div>

      {/* Footer */}
      <footer className="mt-12 bg-[#0F3D2E] text-[#FFF8E7] relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23C9A86A' fill-opacity='0.4'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")` }} />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-3">
                <img src="/images/logo.png" alt="Rosette Bazaar" className="w-10 h-10 rounded-full object-cover border border-[#C9A86A]/30" />
                <div><div className="font-display font-semibold tracking-[0.14em] text-xs">ROSETTE BAZAAR</div><div className="text-[9px] tracking-[0.2em] text-[#C9A86A]">BANGKOK — PARIS</div></div>
              </div>
              <p className="text-xs text-white/60 mt-4 leading-6">{t.footer.tagline} — {lang === 'TH' ? 'ตลาดลักชัวรีลายเสือดาวแห่งเดียวในโลก' : lang === 'FR' ? 'Le seul marché de luxe léopard au monde' : "The world's only leopard-print luxury marketplace."}</p>
              <div className="flex gap-2 mt-4">
                {['IG', 'TT', 'X'].map(s => <a key={s} href="#" className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-[11px] hover:bg-white/15 transition" aria-label={s}>{s}</a>)}
              </div>
            </div>
            {[
              { title: lang === 'TH' ? 'สำรวจ' : lang === 'FR' ? 'Explorer' : 'Explore', links: [{ l: t.nav.marketplace, v: 'marketplace' }, { l: t.nav.impact, v: 'impact' }, { l: t.nav.kids, v: 'kids' }, { l: t.nav.about, v: 'about' }] },
              { title: lang === 'TH' ? 'ช่วยเหลือ' : lang === 'FR' ? 'Aide' : 'Help', links: [{ l: 'Shipping & Returns', v: 'legal' }, { l: 'Size Guide', v: 'legal' }, { l: 'Contact Concierge', v: 'about' }, { l: 'FAQ', v: 'legal' }] },
              { title: lang === 'TH' ? 'กฎหมาย' : lang === 'FR' ? 'Légal' : 'Legal', links: [{ l: 'Privacy Policy', v: 'legal' }, { l: 'Terms of Service', v: 'legal' }, { l: 'Cookie Preferences', v: 'legal' }, { l: 'Sitemap', v: 'legal' }] },
            ].map(col => (
              <div key={col.title}>
                <div className="text-xs font-semibold tracking-[0.14em] text-[#C9A86A]">{col.title}</div>
                <div className="mt-3 space-y-2">
                  {col.links.map(link => (
                    <button key={link.l} onClick={() => { setView(link.v as View); window.scrollTo(0, 0) }} className="block text-xs text-white/70 hover:text-white text-left">{link.l}</button>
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
