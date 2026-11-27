import { useEffect, useState } from 'react'
import { ShieldCheck, Plus, Pencil, Trash2, Save, X, Upload, Image as ImageIcon, Package, BarChart3, Users, Leaf, Eye, Search, Loader2, Check, AlertCircle } from 'lucide-react'
import RichTextEditor from './RichTextEditor'

type Product = any

export default function AdminDashboard({ onClose, toast }: { onClose?: ()=>void, toast: (m:string)=>void }){
  const [products, setProducts] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState<Product|null>(null)
  const [isNew, setIsNew] = useState(false)
  const [search, setSearch] = useState('')
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [activeTab, setActiveTab] = useState<'products'|'orders'|'impact'>('products')
  const [orders, setOrders] = useState<any[]>([])
  const [impact, setImpact] = useState<any>(null)

  const fetchProducts = async () => {
    setLoading(true)
    const res = await fetch('/api/admin-products')
    const data = await res.json()
    if(Array.isArray(data)) setProducts(data)
    setLoading(false)
  }
  const fetchOrders = async () => {
    const r = await fetch('/api/orders')
    const d = await r.json()
    if(Array.isArray(d)) setOrders(d)
  }
  const fetchImpact = async () => {
    const r = await fetch('/api/impact')
    const d = await r.json()
    setImpact(d)
  }
  useEffect(()=>{ fetchProducts(); fetchOrders(); fetchImpact() },[])

  const startNew = () => {
    setEditing({ title_en:'', title_th:'', title_fr:'', description_en:'<p>Describe your leopard atelier piece...</p>', description_th:'', description_fr:'', price_thb: 0, category:'apparel', image:'', images:[], origin:'Bangkok, Thailand', stock:10, badge:'', featured:false })
    setIsNew(true)
  }
  const startEdit = (p:Product) => { setEditing({...p}); setIsNew(false) }

  const handlePhotoUpload = async (file: File) => {
    setUploading(true)
    const reader = new FileReader()
    reader.onload = async () => {
      const base64 = (reader.result as string).split(',')[1]
      const res = await fetch('/api/upload', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ fileName: file.name, fileBase64: base64, contentType: file.type }) })
      const data = await res.json()
      if(data.url){
        setEditing((prev:any)=> prev ? {...prev, image: data.url, images: [...(prev.images||[]), data.url]} : prev)
        toast('Photo uploaded to Supabase ✓')
      }
      setUploading(false)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    if(!editing) return
    if(!editing.title_en || !editing.price_thb){ toast('Title and price required'); return }
    setSaving(true)
    try{
      const method = isNew ? 'POST' : 'PUT'
      const res = await fetch('/api/admin-products', { method, headers:{'Content-Type':'application/json'}, body: JSON.stringify(editing) })
      const data = await res.json()
      if(data.error) throw new Error(data.error)
      toast(isNew ? 'Product created ✓' : 'Product updated ✓')
      setEditing(null)
      fetchProducts()
    }catch(e:any){ toast(e.message||'Save failed') }
    setSaving(false)
  }
  const handleDelete = async (id:string) => {
    if(!confirm('Delete this product?')) return
    await fetch('/api/admin-products', { method:'DELETE', headers:{'Content-Type':'application/json'}, body: JSON.stringify({id}) })
    toast('Product deleted')
    fetchProducts()
  }

  const filtered = products.filter(p=> !search || p.title_en.toLowerCase().includes(search.toLowerCase()) || p.category.includes(search.toLowerCase()))

  return (
    <div className="min-h-screen bg-[#FFFBF0]">
      <div className="leopard-gradient text-white px-4 sm:px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full bg-white/15 backdrop-blur flex items-center justify-center border border-white/20"><ShieldCheck size={18} className="text-[#C9A86A]"/></div>
          <div>
            <div className="font-display font-semibold tracking-[0.12em] text-sm">ROSETTE ADMIN</div>
            <div className="text-[10px] tracking-[0.16em] text-white/70">BACKEND • SUPABASE • SHOPIFY SYNC</div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:flex items-center gap-1.5 bg-white/10 border border-white/15 rounded-full px-3 py-1.5 text-xs"><span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"/> Live • {products.length} products</span>
          {onClose && <button onClick={onClose} className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center hover:bg-white/20"><X size={16}/></button>}
        </div>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex gap-2 bg-white rounded-full p-1 w-fit border border-[#C9A86A]/15">
          {[
            {id:'products', label:'Products', icon: Package},
            {id:'orders', label:'Orders', icon: BarChart3},
            {id:'impact', label:'Impact Ledger', icon: Leaf},
          ].map(t=>(
            <button key={t.id} onClick={()=>setActiveTab(t.id as any)} className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition ${activeTab===t.id ? 'bg-[#0F3D2E] text-white shadow' : 'text-[#8B7355] hover:text-[#0F3D2E]'}`}><t.icon size={14}/>{t.label}</button>
          ))}
        </div>

        {activeTab==='products' && (
          <>
            <div className="flex flex-col sm:flex-row gap-3 mt-6">
              <div className="flex-1 flex items-center gap-2 bg-white border border-[#C9A86A]/20 rounded-full px-4 py-2.5">
                <Search size={14} className="text-[#8B7355]"/>
                <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search products..." className="bg-transparent outline-none text-sm w-full" />
              </div>
              <button onClick={startNew} className="bg-[#0F3D2E] text-white rounded-full px-6 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 hover:bg-[#1A5C45] shadow"><Plus size={16}/> New Product</button>
            </div>

            {editing && (
              <div className="mt-6 glass-card rounded-[24px] p-6 border-2 border-[#C9A86A]/30 shadow-xl">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-display text-xl font-semibold flex items-center gap-2">{isNew ? <><Plus size={18} className="text-[#C9A86A]"/> New Product</> : <><Pencil size={18} className="text-[#C9A86A]"/> Edit Product</>}</h3>
                  <button onClick={()=>setEditing(null)} className="w-8 h-8 rounded-full bg-[#FFF8E8] border border-[#C9A86A]/20 flex items-center justify-center"><X size={14}/></button>
                </div>

                <div className="grid lg:grid-cols-2 gap-4">
                  <label className="text-xs font-semibold">Title (EN) *<input value={editing.title_en} onChange={e=>setEditing({...editing, title_en:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A86A]/20" placeholder="Jaipur Leopard Coat"/></label>
                  <label className="text-xs font-semibold">Title (TH)<input value={editing.title_th} onChange={e=>setEditing({...editing, title_th:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm" placeholder="ชื่อภาษาไทย"/></label>
                  <label className="text-xs font-semibold">Title (FR)<input value={editing.title_fr} onChange={e=>setEditing({...editing, title_fr:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm" placeholder="Titre français"/></label>
                  <label className="text-xs font-semibold">Category
                    <select value={editing.category} onChange={e=>setEditing({...editing, category:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm bg-white">
                      <option value="apparel">Apparel</option><option value="bags">Bags</option><option value="shoes">Shoes</option><option value="home">Home</option><option value="kids">Kids</option><option value="accessories">Accessories</option><option value="vintage">Vintage</option>
                    </select>
                  </label>
                  <label className="text-xs font-semibold">Price (THB) *<input type="number" value={editing.price_thb} onChange={e=>setEditing({...editing, price_thb: Number(e.target.value)})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm"/></label>
                  <label className="text-xs font-semibold">Stock<input type="number" value={editing.stock} onChange={e=>setEditing({...editing, stock: Number(e.target.value)})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm"/></label>
                  <label className="text-xs font-semibold">Origin<input value={editing.origin} onChange={e=>setEditing({...editing, origin:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm" placeholder="Bangkok, Thailand"/></label>
                  <label className="text-xs font-semibold">Badge<input value={editing.badge||''} onChange={e=>setEditing({...editing, badge:e.target.value})} className="mt-1 w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2.5 text-sm" placeholder="LIMITED / NEW"/></label>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold mb-2 flex items-center gap-2"><ImageIcon size={14} className="text-[#C9A86A]"/> Cover Photo — Upload & Edit</div>
                  <div className="flex gap-3 items-start">
                    <div className="w-32 h-32 rounded-2xl bg-[#FFF8E8] border-2 border-dashed border-[#C9A86A]/30 flex items-center justify-center overflow-hidden shrink-0">
                      {editing.image ? <img src={editing.image} alt="cover" className="w-full h-full object-cover"/> : <ImageIcon size={24} className="text-[#C9A86A]/40"/>}
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="flex items-center gap-2 bg-[#0F3D2E] text-white rounded-full px-4 py-2 text-xs font-semibold w-fit cursor-pointer hover:bg-[#1A5C45]">
                        {uploading ? <Loader2 size={14} className="animate-spin"/> : <Upload size={14}/>} {uploading ? 'Uploading...' : 'Upload Photo'}
                        <input type="file" accept="image/*" className="hidden" onChange={e=> e.target.files?.[0] && handlePhotoUpload(e.target.files[0])} />
                      </label>
                      <input value={editing.image||''} onChange={e=>setEditing({...editing, image:e.target.value})} placeholder="Or paste image URL..." className="w-full border border-[#C9A86A]/20 rounded-xl px-3 py-2 text-xs" />
                      <p className="text-[11px] text-[#8B7355]">Uploads to Supabase Storage <code className="bg-[#FFF8E8] px-1 rounded">rosette-uploads</code> bucket. Public URL auto-inserted. You can crop/replace anytime.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4">
                  <div className="text-xs font-semibold mb-2">Description (Rich Text) — with inline photo upload</div>
                  <RichTextEditor value={editing.description_en} onChange={(v)=>setEditing({...editing, description_en:v})} onImageUpload={(url)=>setEditing((prev:any)=>({...prev, images:[...(prev.images||[]), url]}))} />
                  <div className="grid sm:grid-cols-2 gap-3 mt-3">
                    <div><div className="text-[11px] font-semibold text-[#8B7355]">TH Description</div><RichTextEditor value={editing.description_th||''} onChange={(v)=>setEditing({...editing, description_th:v})} /></div>
                    <div><div className="text-[11px] font-semibold text-[#8B7355]">FR Description</div><RichTextEditor value={editing.description_fr||''} onChange={(v)=>setEditing({...editing, description_fr:v})} /></div>
                  </div>
                </div>

                <div className="flex gap-2 mt-6">
                  <button onClick={handleSave} disabled={saving} className="flex-1 bg-[#0F3D2E] text-white rounded-full py-3 font-semibold text-sm flex items-center justify-center gap-2 hover:bg-[#1A5C45] disabled:opacity-50">{saving ? <Loader2 size={16} className="animate-spin"/> : <Save size={16}/>} {saving ? 'Saving...' : isNew ? 'Create Product' : 'Save Changes'}</button>
                  <button onClick={()=>setEditing(null)} className="px-6 py-3 rounded-full border border-[#C9A86A]/20 bg-white text-sm font-semibold">Cancel</button>
                </div>
              </div>
            )}

            <div className="mt-6 bg-white rounded-[20px] border border-[#C9A86A]/15 overflow-hidden">
              <div className="px-5 py-3 bg-[#FFFBF0] border-b border-[#C9A86A]/10 flex items-center justify-between">
                <span className="text-xs font-bold tracking-[0.14em] text-[#0F3D2E]">{filtered.length} PRODUCTS</span>
                <span className="text-[11px] text-[#8B7355]">Click pencil to edit • Rich text & photos editable inline</span>
              </div>
              {loading ? <div className="p-8 text-center"><Loader2 className="animate-spin mx-auto text-[#C9A86A]"/></div> : (
                <div className="divide-y divide-[#C9A86A]/10">
                  {filtered.map(p=>(
                    <div key={p.id} className="flex items-center gap-4 p-4 hover:bg-[#FFFBF0]/50 transition">
                      <img src={p.image} alt="" className="w-14 h-14 rounded-xl object-cover bg-[#FFF8E8] border border-[#C9A86A]/15"/>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold truncate">{p.title_en}</div>
                        <div className="text-xs text-[#8B7355]">{p.category} • {p.origin} • {p.stock} in stock {p.featured && '• Featured'}</div>
                      </div>
                      <div className="text-sm font-bold hidden sm:block">{p.price_thb.toLocaleString()} THB</div>
                      <span className={`hidden sm:inline text-[10px] font-bold px-2 py-1 rounded-full ${p.stock>5 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>{p.stock>5 ? 'In Stock' : 'Low'}</span>
                      <div className="flex gap-1">
                        <button onClick={()=>startEdit(p)} className="w-8 h-8 rounded-full bg-[#0F3D2E] text-white flex items-center justify-center hover:bg-[#1A5C45]"><Pencil size={12}/></button>
                        <button onClick={()=>handleDelete(p.id)} className="w-8 h-8 rounded-full bg-white border border-red-200 text-red-600 flex items-center justify-center hover:bg-red-50"><Trash2 size={12}/></button>
                      </div>
                    </div>
                  ))}
                  {filtered.length===0 && <div className="p-8 text-center text-sm text-[#8B7355]">No products found</div>}
                </div>
              )}
            </div>
          </>
        )}

        {activeTab==='orders' && (
          <div className="mt-6 bg-white rounded-[20px] border border-[#C9A86A]/15 overflow-hidden">
            <div className="px-5 py-3 bg-[#FFFBF0] border-b border-[#C9A86A]/10 text-xs font-bold tracking-[0.14em]">{orders.length} ORDERS • SHOPIFY SYNCED</div>
            <div className="divide-y divide-[#C9A86A]/10">
              {orders.map((o:any)=>(
                <div key={o.id} className="p-4 flex items-center justify-between">
                  <div><div className="text-sm font-semibold">{o.customer_email}</div><div className="text-xs text-[#8B7355]">{o.shipping_country} • {o.currency} • {new Date(o.created_at).toLocaleDateString()} • {o.status}</div></div>
                  <div className="text-right"><div className="text-sm font-bold">{o.total_thb?.toLocaleString()} THB</div><div className="text-[11px] text-emerald-700">Donation {o.donation_thb} THB</div></div>
                </div>
              ))}
              {orders.length===0 && <div className="p-8 text-center text-sm text-[#8B7355]">No orders yet</div>}
            </div>
          </div>
        )}

        {activeTab==='impact' && (
          <div className="mt-6 grid lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-[20px] border border-[#C9A86A]/15 p-5"><div className="text-xs font-bold tracking-widest text-[#8B7355]">TOTAL DONATED</div><div className="font-display text-2xl font-semibold mt-2">{impact?.totalDonated?.toLocaleString()||0} THB</div><div className="text-xs text-[#8B7355] mt-1">3% of all sales</div></div>
            <div className="bg-white rounded-[20px] border border-[#C9A86A]/15 p-5"><div className="text-xs font-bold tracking-widest text-[#8B7355]">LEOPARDS PROTECTED</div><div className="font-display text-2xl font-semibold mt-2">{impact?.leopardsProtected||0}</div><div className="text-xs text-[#8B7355] mt-1">Across 3 reserves</div></div>
            <div className="bg-white rounded-[20px] border border-[#C9A86A]/15 p-5"><div className="text-xs font-bold tracking-widest text-[#8B7355]">ORDERS</div><div className="font-display text-2xl font-semibold mt-2">{impact?.totalOrders||0}</div><div className="text-xs text-[#8B7355] mt-1">Shopify webhooks</div></div>
          </div>
        )}
      </div>
    </div>
  )
}
