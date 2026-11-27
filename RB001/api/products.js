import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, DELETE, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, Authorization');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){
      const { category, search, id } = req.query;
      let query = supabase.from('products').select('*').order('created_at',{ascending:false});
      if(id) query = query.eq('id', id);
      if(category && category!=='all') query = query.eq('category', category);
      if(search) query = query.ilike('title_en', `%${search}%`);
      const { data, error } = await query;
      if(error) throw error;
      return res.status(200).json(data);
    }
    if(req.method==='POST'){
      const { data, error } = await supabase.from('products').insert(req.body).select().single();
      if(error) throw error;
      return res.status(201).json(data);
    }
    res.status(405).json({error:'Method not allowed'});
  }catch(err){ console.error(err); res.status(500).json({error:err.message}); }
}
