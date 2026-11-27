import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){
      const { data, error } = await supabase.from('products').select('*').order('created_at',{ascending:false});
      if(error) throw error;
      return res.status(200).json(data);
    }
    if(req.method==='POST'){
      const body=req.body;
      const id = body.id || `p${Date.now()}`;
      const payload={ id, title_en: body.title_en, title_th: body.title_th||body.title_en, title_fr: body.title_fr||body.title_en, description_en: body.description_en, description_th: body.description_th||body.description_en, description_fr: body.description_fr||body.description_en, price_thb: Number(body.price_thb)||0, category: body.category||'apparel', image: body.image||'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=600&q=80', images: body.images||[body.image], origin: body.origin||'Bangkok, Thailand', stock: Number(body.stock)||10, badge: body.badge||null, featured: !!body.featured, created_at: new Date().toISOString() };
      const { data, error } = await supabase.from('products').insert(payload).select().single();
      if(error) throw error;
      return res.status(201).json(data);
    }
    if(req.method==='PUT'){
      const { id, ...updates } = req.body;
      if(!id) return res.status(400).json({error:'Missing id'});
      const { data, error } = await supabase.from('products').update(updates).eq('id', id).select().single();
      if(error) throw error;
      return res.status(200).json(data);
    }
    if(req.method==='DELETE'){
      const { id } = req.body;
      const { error } = await supabase.from('products').delete().eq('id', id);
      if(error) throw error;
      return res.status(200).json({ok:true});
    }
  }catch(err){ console.error(err); res.status(500).json({error:err.message}); }
}
