import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type, X-Shopify-Hmac-Sha256');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    const payload = req.body;
    // Simulate Shopify order webhook
    const orderData = {
      shopify_order_id: payload.id?.toString() || `shopify_${Date.now()}`,
      customer_email: payload.email || payload.customer?.email || 'guest@rosette.bazaar',
      items: (payload.line_items||[]).map(li=>({ title_en: li.title, quantity: li.quantity, price_thb: Math.round(li.price*36), category: 'Apparel' })),
      subtotal_thb: Math.round((payload.total_price||0)*36),
      currency: payload.currency || 'THB',
      shipping_country: payload.shipping_address?.country || 'Thailand',
      status: 'paid',
      payment_method: 'shopify'
    };
    if(!orderData.items.length && payload.items){
      orderData.items = payload.items;
      orderData.subtotal_thb = payload.subtotal_thb;
    }
    const donation = Math.round(orderData.subtotal_thb*0.03);
    const { data, error } = await supabase.from('orders').insert({
      customer_email: orderData.customer_email,
      items: orderData.items,
      subtotal_thb: orderData.subtotal_thb,
      donation_thb: donation,
      total_thb: orderData.subtotal_thb,
      currency: orderData.currency,
      status: 'paid',
      shipping_country: orderData.shipping_country,
      payment_method: 'shopify',
      shopify_order_id: orderData.shopify_order_id
    }).select().single();
    if(error) throw error;
    await supabase.from('impact_ledger').insert({
      order_id: data.id,
      amount_thb: donation,
      country: orderData.shipping_country,
      category: orderData.items[0]?.category || 'General',
      currency: orderData.currency
    });
    return res.status(200).json({ success:true, order: data, donation });
  }catch(err){ console.error(err); res.status(500).json({error:err.message}); }
}
