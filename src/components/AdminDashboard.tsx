import { useCallback, useEffect, useState } from 'react'
import { ShieldCheck, Plus, Pencil, Trash2, Save, X, Upload, Image as ImageIcon, Package, BarChart3, Leaf, Search, Loader2, LogOut, Database, LogIn } from 'lucide-react'
import { collection, getDocs, limit, query } from 'firebase/firestore'
import RichTextEditor from './RichTextEditor'
import { useFirebase } from './FirebaseProvider'
import { auth, db } from '../firebase'
import {
  deleteProductFromFirestore,
  fetchImpactFromFirestore,
  fetchOrdersFromFirestore,
  fetchProductsFromFirestore,
  saveProductToFirestore,
  seedCatalogToFirestore,
  updateOrderStatusInFirestore,
  type ImpactStats,
  type OrderRecord,
  type ProductRecord,
} from '../lib/firestoreService'

export default function AdminDashboard({
  onClose,
  toast,
  onCatalogUpdated,
}: {
  onClose?: () => void
  toast: (m: string) => void
  onCatalogUpdated?: () => void
}) {
  const { user, authReady, isAdmin, signIn, signOut } = useFirebase()
  const [products, setProducts] = useState<ProductRecord[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Partial<ProductRecord> | null>(null)
  const [isNew, setIsNew] = useState(false)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [seeding, setSeeding] = useState(false)
  const [needsSeed, setNeedsSeed] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null)
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<'products' | 'orders' | 'impact'>('products')
  const [orders, setOrders] = useState<OrderRecord[]>([])
  const [impact, setImpact] = useState<ImpactStats | null>(null)

  const refreshAdminData = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const [prodCheck, prods, ords, imp] = await Promise.all([
        getDocs(query(collection(db, 'products'), limit(1))),
        fetchProductsFromFirestore(),
        fetchOrdersFromFirestore(user.uid, isAdmin),
        fetchImpactFromFirestore(),
      ])
      setNeedsSeed(prodCheck.empty)
      setProducts(prods)
      setOrders(ords)
      setImpact(imp)
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed to load admin data')
    } finally {
      setLoading(false)
    }
  }, [user, isAdmin, toast])

  useEffect(() => {
    if (!authReady || !user || !isAdmin) return
    let active = true
    const run = async () => {
      try {
        const [prodCheck, prods, ords, imp] = await Promise.all([
          getDocs(query(collection(db, 'products'), limit(1))),
          fetchProductsFromFirestore(),
          fetchOrdersFromFirestore(user.uid, isAdmin),
          fetchImpactFromFirestore(),
        ])
        if (!active) return
        setNeedsSeed(prodCheck.empty)
        setProducts(prods)
        setOrders(ords)
        setImpact(imp)
      } catch (e: unknown) {
        if (active) toast(e instanceof Error ? e.message : 'Failed to load admin data')
      } finally {
        if (active) setLoading(false)
      }
    }
    void run()
    return () => {
      active = false
    }
  }, [authReady, user, isAdmin, toast])

  const handleSeed = async () => {
    setSeeding(true)
    try {
      await seedCatalogToFirestore()
      toast('Initial catalog seeded to Firestore ✓')
      setNeedsSeed(false)
      await refreshAdminData()
      onCatalogUpdated?.()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Seeding failed')
    } finally {
      setSeeding(false)
    }
  }

  const startNew = () => {
    setEditing({
      title_en: '',
      title_th: '',
      title_fr: '',
      description_en: '<p>Describe your leopard atelier piece...</p>',
      description_th: '',
      description_fr: '',
      price_thb: 0,
      category: 'apparel',
      image: '',
      images: [],
      origin: 'Bangkok, Thailand',
      stock: 10,
      badge: '',
      featured: false,
    })
    setIsNew(true)
  }

  const startEdit = (p: ProductRecord) => {
    setEditing({ ...p })
    setIsNew(false)
  }

  const handlePhotoUpload = async (file: File) => {
    setUploading(true)
    try {
      const token = await auth.currentUser?.getIdToken()
      if (!token) {
        toast('Admin sign-in required to upload images')
        setUploading(false)
        return
      }
      const reader = new FileReader()
      reader.onload = async () => {
        try {
          const base64 = (reader.result as string).split(',')[1]
          const res = await fetch('/api/upload', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ fileName: file.name, fileBase64: base64, contentType: file.type }),
          })
          const data = await res.json()
          if (res.ok && data.url) {
            setEditing((prev) =>
              prev ? { ...prev, image: data.url, images: [...(prev.images || []), data.url] } : prev
            )
            toast('Photo uploaded ✓')
          } else {
            toast(data.error || 'Photo upload failed')
          }
        } catch {
          toast('Photo upload failed')
        } finally {
          setUploading(false)
        }
      }
      reader.readAsDataURL(file)
    } catch {
      toast('Photo upload failed')
      setUploading(false)
    }
  }

  const handleSave = async () => {
    if (!editing) return
    if (!editing.title_en || !editing.price_thb) {
      toast('Title and price required')
      return
    }
    setSaving(true)
    try {
      await saveProductToFirestore(editing, isNew)
      toast(isNew ? 'Product created in Firestore ✓' : 'Product updated in Firestore ✓')
      setEditing(null)
      setNeedsSeed(false)
      await refreshAdminData()
      onCatalogUpdated?.()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Save failed')
    }
    setSaving(false)
  }

  const handleDelete = async (id: string) => {
    try {
      await deleteProductFromFirestore(id)
      setConfirmDeleteId(null)
      toast('Product deleted from Firestore')
      await refreshAdminData()
      onCatalogUpdated?.()
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Delete failed')
    }
  }

  const handleOrderStatusChange = async (orderId: string, nextStatus: OrderRecord['status']) => {
    setUpdatingOrderId(orderId)
    try {
      await updateOrderStatusInFirestore(orderId, nextStatus)
      setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status: nextStatus } : o)))
      toast(`Order #${orderId.slice(0, 8)} → ${nextStatus}`)
    } catch (e: unknown) {
      toast(e instanceof Error ? e.message : 'Failed to update status')
    } finally {
      setUpdatingOrderId(null)
    }
  }

  if (!authReady) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <Loader2 className="animate-spin text-[#C9A86A]" size={28} />
      </div>
    )
  }

  if (!user) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-card rounded-[24px] p-8 text-center border border-[#C9A86A]/25">
          <div className="w-12 h-12 rounded-full bg-[#0F3D2E] text-[#C9A86A] flex items-center justify-center mx-auto">
            <ShieldCheck size={22} />
          </div>
          <h2 className="font-display text-2xl font-semibold mt-4 text-[#0F3D2E] dark:text-[#FFF8E7]">Rosette Atelier Admin</h2>
          <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-2 leading-5">
            Sign in with your authorized Google account to manage Firestore products, orders, and conservation ledger entries.
          </p>
          <div className="mt-6 flex flex-col gap-2">
            <button
              type="button"
              onClick={() => signIn().catch(() => toast('Google sign-in cancelled'))}
              className="w-full bg-[#0F3D2E] text-white rounded-full py-3 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1A5C45] transition border border-[#C9A86A]/35"
            >
              <LogIn size={16} /> Sign in with Google
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="w-full bg-white dark:bg-[#103024] border border-[#C9A86A]/25 rounded-full py-2.5 text-xs font-semibold text-[#8B7355] dark:text-[#D4B98A] hover:text-[#0F3D2E] dark:hover:text-[#FFF8E7]"
              >
                Back to Storefront
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6">
        <div className="max-w-md w-full glass-card rounded-[24px] p-8 text-center border border-[#C9A86A]/25">
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 flex items-center justify-center mx-auto border border-amber-200 dark:border-amber-500/40">
            <ShieldCheck size={22} />
          </div>
          <h2 className="font-display text-2xl font-semibold mt-4 text-[#0F3D2E] dark:text-[#FFF8E7]">Admin Access Required</h2>
          <p className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-2 leading-5">
            Signed in as <span className="font-semibold text-[#0F3D2E] dark:text-[#FFF8E7]">{user.email}</span>. Only authorized Rosette Bazaar administrators can modify catalog records.
          </p>
          <div className="mt-6 flex gap-2">
            <button
              type="button"
              onClick={() => signOut()}
              className="flex-1 bg-white dark:bg-[#103024] border border-[#C9A86A]/25 text-[#0F3D2E] dark:text-[#FFF8E7] rounded-full py-2.5 text-xs font-semibold flex items-center justify-center gap-1.5"
            >
              <LogOut size={14} /> Sign Out
            </button>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="flex-1 bg-[#0F3D2E] text-white rounded-full py-2.5 text-xs font-semibold border border-[#C9A86A]/35"
              >
                Storefront
              </button>
            )}
          </div>
        </div>
      </div>
    )
  }

  const filtered = products.filter(
    (p) =>
      !search ||
      p.title_en.toLowerCase().includes(search.toLowerCase()) ||
      p.category.includes(search.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-[#FFFBF0] dark:bg-[#071A13] text-[#0F3D2E] dark:text-[#FFF8E7]">
      <div className="leopard-gradient text-white px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur flex items-center justify-center border border-white/20">
            <ShieldCheck size={18} className="text-[#C9A86A]" />
          </div>
          <div>
            <div className="font-display font-semibold tracking-[0.12em] text-sm">ROSETTE ADMIN</div>
            <div className="text-[10px] tracking-[0.16em] text-white/70">
              FIREBASE FIRESTORE • SHOPIFY SYNC
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs tabular-nums">
            {products.length} products
          </span>
          <button
            type="button"
            onClick={() => signOut()}
            className="hidden sm:flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs hover:bg-white/20"
            title="Sign out"
          >
            <LogOut size={12} /> {user.email?.split('@')[0]}
          </button>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close admin"
              className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center hover:bg-white/20"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex gap-2 bg-white dark:bg-[#0D281E] rounded-full p-1 w-fit border border-[#C9A86A]/20">
            {[
              { id: 'products', label: 'Products', icon: Package },
              { id: 'orders', label: 'Orders', icon: BarChart3 },
              { id: 'impact', label: 'Impact Ledger', icon: Leaf },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id as 'products' | 'orders' | 'impact')}
                className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition ${
                  activeTab === tab.id ? 'bg-[#0F3D2E] text-white shadow' : 'text-[#8B7355] dark:text-[#D4B98A] hover:text-[#0F3D2E] dark:hover:text-[#FFF8E7]'
                }`}
              >
                <tab.icon size={14} />
                {tab.label}
              </button>
            ))}
          </div>

          {needsSeed && (
            <button
              type="button"
              onClick={handleSeed}
              disabled={seeding}
              className="bg-[#C9A86A] text-[#0F3D2E] rounded-full px-5 py-2 text-xs font-bold flex items-center gap-2 hover:bg-[#E8C99A] transition shadow"
            >
              {seeding ? <Loader2 size={14} className="animate-spin" /> : <Database size={14} />}
              {seeding ? 'Seeding Firestore...' : 'Seed Catalog to Firestore'}
            </button>
          )}
        </div>

        {activeTab === 'products' && (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <div className="flex-1 flex items-center gap-2 bg-white dark:bg-[#0D281E] border border-[#C9A86A]/25 rounded-full px-4 py-2.5">
                <Search size={14} className="text-[#8B7355] dark:text-[#D4B98A]" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search products..."
                  className="bg-transparent outline-none text-sm w-full text-[#0F3D2E] dark:text-[#FFF8E7] placeholder:text-[#8B7355]/70 dark:placeholder:text-[#D4B98A]/60"
                />
              </div>
              <button
                type="button"
                onClick={startNew}
                className="bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full px-6 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1A5C45] shadow"
              >
                <Plus size={16} /> New Product
              </button>
            </div>

            {editing && (
              <div className="mt-6 glass-card rounded-[24px] p-6 border-2 border-[#C9A86A]/30 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-semibold flex items-center gap-2">
                    {isNew ? (
                      <>
                        <Plus size={18} className="text-[#C9A86A]" /> New Product
                      </>
                    ) : (
                      <>
                        <Pencil size={18} className="text-[#C9A86A]" /> Edit Product
                      </>
                    )}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    aria-label="Close editor"
                    className="w-8 h-8 rounded-full bg-[#FFF8E8] dark:bg-[#103024] border border-[#C9A86A]/25 text-[#0F3D2E] dark:text-[#FFF8E7] flex items-center justify-center"
                  >
                    <X size={14} />
                  </button>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  <label className="text-xs font-semibold">
                    Title (EN) *
                    <input
                      value={editing.title_en || ''}
                      onChange={(e) => setEditing({ ...editing, title_en: e.target.value })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A86A]/20"
                      placeholder="Jaipur Leopard Coat"
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Title (TH)
                    <input
                      value={editing.title_th || ''}
                      onChange={(e) => setEditing({ ...editing, title_th: e.target.value })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                      placeholder="ชื่อภาษาไทย"
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Title (FR)
                    <input
                      value={editing.title_fr || ''}
                      onChange={(e) => setEditing({ ...editing, title_fr: e.target.value })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                      placeholder="Titre français"
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Category
                    <select
                      value={editing.category || 'apparel'}
                      onChange={(e) => setEditing({ ...editing, category: e.target.value })}
                      className="mt-1 w-full border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7]"
                    >
                      <option value="apparel">Apparel</option>
                      <option value="bags">Bags</option>
                      <option value="shoes">Shoes</option>
                      <option value="home">Home</option>
                      <option value="kids">Kids</option>
                      <option value="accessories">Accessories</option>
                      <option value="vintage">Vintage</option>
                    </select>
                  </label>
                  <label className="text-xs font-semibold">
                    Price (THB) *
                    <input
                      type="number"
                      value={editing.price_thb ?? 0}
                      onChange={(e) => setEditing({ ...editing, price_thb: Number(e.target.value) })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Stock
                    <input
                      type="number"
                      value={editing.stock ?? 0}
                      onChange={(e) => setEditing({ ...editing, stock: Number(e.target.value) })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Origin
                    <input
                      value={editing.origin || ''}
                      onChange={(e) => setEditing({ ...editing, origin: e.target.value })}
                      className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                      placeholder="Bangkok, Thailand"
                    />
                  </label>
                  <div className="flex items-end gap-4">
                    <label className="flex-1 text-xs font-semibold">
                      Badge
                      <input
                        value={editing.badge || ''}
                        onChange={(e) => setEditing({ ...editing, badge: e.target.value })}
                        className="mt-1 w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2.5 text-sm"
                        placeholder="LIMITED / NEW"
                      />
                    </label>
                    <label className="flex items-center gap-2 pb-2.5 text-xs font-semibold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editing.featured)}
                        onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                        className="w-4 h-4 accent-[#0F3D2E]"
                      />
                      Featured on Home
                    </label>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold mb-2 flex items-center gap-2">
                    <ImageIcon size={14} className="text-[#C9A86A]" /> Cover Photo — Upload & Edit
                  </div>
                  <div className="flex gap-3 items-start">
                    <div className="w-32 h-32 rounded-2xl bg-[#FFF8E8] dark:bg-[#103024] border-2 border-dashed border-[#C9A86A]/30 flex items-center justify-center overflow-hidden shrink-0">
                      {editing.image ? (
                        <img src={editing.image} alt="cover" className="w-full h-full object-cover" />
                      ) : (
                        <ImageIcon size={24} className="text-[#C9A86A]/40" />
                      )}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="flex items-center gap-2 bg-[#0F3D2E] text-white rounded-full px-4 py-2 text-xs font-semibold w-fit cursor-pointer hover:bg-[#1A5C45] border border-[#C9A86A]/35">
                        {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}{' '}
                        {uploading ? 'Uploading...' : 'Upload Photo'}
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/gif"
                          className="hidden"
                          onChange={(e) => e.target.files?.[0] && void handlePhotoUpload(e.target.files[0])}
                        />
                      </label>
                      <input
                        value={editing.image || ''}
                        onChange={(e) => setEditing({ ...editing, image: e.target.value })}
                        placeholder="Or paste image URL..."
                        className="w-full bg-white dark:bg-[#0D281E] text-[#0F3D2E] dark:text-[#FFF8E7] border border-[#C9A86A]/25 rounded-xl px-3 py-2 text-xs"
                      />
                      <p className="text-[11px] text-[#8B7355] dark:text-[#D4B98A]">
                        Authenticated upload to <code className="bg-[#FFF8E8] dark:bg-[#103024] px-1 rounded">/uploads</code> (PNG/JPG/WEBP/GIF up to 5 MB).
                      </p>
                      {(editing.images?.length ?? 0) > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                          {(editing.images || []).map((imgUrl, idx) => (
                            <div key={`${imgUrl}-${idx}`} className="relative w-12 h-12 rounded-xl overflow-hidden border border-[#C9A86A]/25">
                              <img src={imgUrl} alt="" className="w-full h-full object-cover" />
                              <button
                                type="button"
                                aria-label="Remove gallery photo"
                                onClick={() =>
                                  setEditing((prev) =>
                                    prev
                                      ? {
                                          ...prev,
                                          images: (prev.images || []).filter((_, i) => i !== idx),
                                        }
                                      : prev
                                  )
                                }
                                className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-[#0F3D2E]/90 text-white flex items-center justify-center"
                              >
                                <X size={10} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold mb-2">Description (Rich Text) — with inline photo upload</div>
                  <RichTextEditor
                    value={editing.description_en || ''}
                    onChange={(v) => setEditing({ ...editing, description_en: v })}
                    onImageUpload={(url) =>
                      setEditing((prev) => ({ ...prev, images: [...(prev?.images || []), url] }))
                    }
                  />
                  <div className="grid sm:grid-cols-2 gap-3 mt-3">
                    <div>
                      <div className="text-[11px] font-semibold text-[#8B7355] dark:text-[#D4B98A]">TH Description</div>
                      <RichTextEditor
                        value={editing.description_th || ''}
                        onChange={(v) => setEditing({ ...editing, description_th: v })}
                      />
                    </div>
                    <div>
                      <div className="text-[11px] font-semibold text-[#8B7355] dark:text-[#D4B98A]">FR Description</div>
                      <RichTextEditor
                        value={editing.description_fr || ''}
                        onChange={(v) => setEditing({ ...editing, description_fr: v })}
                      />
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button
                    type="button"
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 bg-[#0F3D2E] text-white border border-[#C9A86A]/35 rounded-full py-3 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#1A5C45] disabled:opacity-50"
                  >
                    {saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />}{' '}
                    {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(null)}
                    className="px-6 py-3 rounded-full border border-[#C9A86A]/25 bg-white dark:bg-[#103024] text-[#0F3D2E] dark:text-[#FFF8E7] text-sm font-semibold"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="mt-6 bg-white dark:bg-[#0D281E] rounded-[20px] border border-[#C9A86A]/20 overflow-hidden">
              <div className="px-5 py-3 bg-[#FFFBF0] dark:bg-[#0A1F17] border-b border-[#C9A86A]/15 flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.14em] text-[#0F3D2E] dark:text-[#FFF8E7] tabular-nums">{filtered.length} PRODUCTS</span>
                <span className="text-[11px] text-[#8B7355] dark:text-[#D4B98A]">Click pencil to edit • Synced with Firestore</span>
              </div>
              {loading ? (
                <div className="p-8 text-center">
                  <Loader2 className="animate-spin mx-auto text-[#C9A86A]" />
                </div>
              ) : (
                <div className="divide-y divide-[#C9A86A]/15">
                  {filtered.map((p) => (
                    <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-[#FFFBF0]/50 dark:hover:bg-[#103024] transition">
                      <img
                        src={p.image}
                        alt={p.title_en}
                        referrerPolicy="no-referrer"
                        className="w-14 h-14 rounded-xl object-cover bg-[#FFF8E8] dark:bg-[#103024] border border-[#C9A86A]/20"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate">{p.title_en}</div>
                        <div className="text-xs text-[#8B7355] dark:text-[#D4B98A]">
                          {p.category} • {p.origin} • {p.stock} in stock {p.featured && '• Featured'}
                        </div>
                      </div>
                      <div className="text-sm font-bold hidden sm:block tabular-nums">{p.price_thb.toLocaleString()} THB</div>
                      <span
                        className={`hidden sm:inline text-[10px] font-bold px-2 py-1 rounded-full ${
                          p.stock > 5
                            ? 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-500/40'
                            : 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-500/40'
                        }`}
                      >
                        {p.stock > 5 ? 'In Stock' : 'Low'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => startEdit(p)}
                          aria-label={`Edit ${p.title_en}`}
                          className="w-8 h-8 rounded-full bg-[#0F3D2E] text-white border border-[#C9A86A]/35 flex items-center justify-center hover:bg-[#1A5C45]"
                        >
                          <Pencil size={12} />
                        </button>
                        {confirmDeleteId === p.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => void handleDelete(p.id)}
                              className="px-2.5 py-1 rounded-full bg-red-600 text-white text-[11px] font-semibold"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded-full bg-white dark:bg-[#103024] border border-[#C9A86A]/25 text-[11px]"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(p.id)}
                            aria-label={`Delete ${p.title_en}`}
                            className="w-8 h-8 rounded-full bg-white dark:bg-[#103024] border border-red-200 dark:border-red-500/40 text-red-600 dark:text-red-400 flex items-center justify-center hover:bg-red-50 dark:hover:bg-red-950/40"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {filtered.length === 0 && (
                    <div className="p-8 text-center text-sm text-[#8B7355] dark:text-[#D4B98A]">No products found</div>
                  )}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab === 'orders' && (
          <div className="mt-6 bg-white dark:bg-[#0D281E] rounded-[20px] border border-[#C9A86A]/20 overflow-hidden">
            <div className="px-5 py-3 bg-[#FFFBF0] dark:bg-[#0A1F17] border-b border-[#C9A86A]/15 text-xs font-bold tracking-[0.14em]">
              {orders.length} ORDERS • FIRESTORE SYNCED
            </div>
            <div className="divide-y divide-[#C9A86A]/15">
              {orders.map((o) => (
                <div key={o.id} className="p-4 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-sm font-semibold">{o.customer_email}</div>
                    <div className="text-xs text-[#8B7355] dark:text-[#D4B98A]">
                      #{o.id.slice(0, 10)} • {o.shipping_country} • {o.currency} • {new Date(o.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <select
                      aria-label={`Order status for ${o.id}`}
                      value={o.status}
                      disabled={updatingOrderId === o.id}
                      onChange={(e) => void handleOrderStatusChange(o.id, e.target.value as OrderRecord['status'])}
                      className="border border-[#C9A86A]/30 rounded-full px-3 py-1.5 text-xs font-semibold bg-[#FFFBF0] dark:bg-[#103024] text-[#0F3D2E] dark:text-[#FFF8E7] focus:outline-none"
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                      <option value="fulfilled">Fulfilled</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <div className="text-right tabular-nums">
                      <div className="text-sm font-bold">{o.total_thb?.toLocaleString()} THB</div>
                      <div className="text-[11px] text-emerald-700 dark:text-emerald-300">Donation {o.donation_thb} THB</div>
                    </div>
                  </div>
                </div>
              ))}
              {orders.length === 0 && (
                <div className="p-8 text-center text-sm text-[#8B7355] dark:text-[#D4B98A]">No orders yet</div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'impact' && (
          <div className="mt-6 grid lg:grid-cols-3 gap-4">
            <div className="bg-white dark:bg-[#0D281E] rounded-[20px] border border-[#C9A86A]/20 p-5">
              <div className="text-xs font-bold tracking-widest text-[#8B7355] dark:text-[#D4B98A]">TOTAL DONATED</div>
              <div className="font-display text-2xl font-semibold mt-2 tabular-nums">
                {impact?.totalDonated?.toLocaleString() || 0} THB
              </div>
              <div className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1">3% of all sales</div>
            </div>
            <div className="bg-white dark:bg-[#0D281E] rounded-[20px] border border-[#C9A86A]/20 p-5">
              <div className="text-xs font-bold tracking-widest text-[#8B7355] dark:text-[#D4B98A]">LEOPARDS PROTECTED</div>
              <div className="font-display text-2xl font-semibold mt-2 tabular-nums">{impact?.leopardsProtected || 0}</div>
              <div className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1">Across 3 reserves</div>
            </div>
            <div className="bg-white dark:bg-[#0D281E] rounded-[20px] border border-[#C9A86A]/20 p-5">
              <div className="text-xs font-bold tracking-widest text-[#8B7355] dark:text-[#D4B98A]">ORDERS</div>
              <div className="font-display text-2xl font-semibold mt-2 tabular-nums">{impact?.totalOrders || 0}</div>
              <div className="text-xs text-[#8B7355] dark:text-[#D4B98A] mt-1">Recorded in Firestore</div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
