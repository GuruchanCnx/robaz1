import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, POST, PUT, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    if(req.method==='GET'){
      const { data, error } = await supabase.from('orders').select('*').order('created_at',{ascending:false}).limit(50);
      if(error) throw error;
      return res.status(200).json(data);
    }
    if(req.method==='POST'){
      const body = req.body;
      const subtotal = body.subtotal_thb || 0;
      const donation = Math.round(subtotal * 0.03);
      const payload = {
        customer_email: body.customer_email || 'guest@rosette.bazaar',
        items: body.items,
        subtotal_thb: subtotal,
        donation_thb: donation,
        total_thb: subtotal,
        currency: body.currency || 'THB',
        status: body.status || 'paid',
        shipping_country: body.shipping_country || 'Thailand',
        payment_method: body.payment_method || 'shopify',
        shopify_order_id: body.shopify_order_id || `shopify_${Date.now()}`
      };
      const { data, error } = await supabase.from('orders').insert(payload).select().single();
      if(error) throw error;
      // also insert into impact ledger
      await supabase.from('impact_ledger').insert({
        order_id: data.id,
        amount_thb: donation,
        country: payload.shipping_country,
        category: body.items?.[0]?.category || 'General',
        currency: payload.currency
      });
      return res.status(201).json(data);
    }
    if(req.method==='PUT'){
      const { id, status } = req.body;
      const { data, error } = await supabase.from('orders').update({ status }).eq('id', id).select().single();
      if(error) throw error;
      return res.status(200).json(data);
    }
    res.status(405).json({error:'Method not allowed'});
  }catch(err){ console.error(err); res.status(500).json({error:err.message}); }
}
