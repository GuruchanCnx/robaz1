import supabase from './db-client.js';
export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    const { data: orders } = await supabase.from('orders').select('*');
    const { data: ledger } = await supabase.from('impact_ledger').select('*');
    const totalDonated = (ledger||[]).reduce((s,r)=>s+(r.amount_thb||0),0);
    const totalOrders = (orders||[]).length;
    // by country
    const byCountry = {};
    (ledger||[]).forEach(r=>{ byCountry[r.country]=(byCountry[r.country]||0)+r.amount_thb; });
    const byCategory = {};
    (ledger||[]).forEach(r=>{ byCategory[r.category]=(byCategory[r.category]||0)+r.amount_thb; });
    const byDate = {};
    (ledger||[]).forEach(r=>{ const d=new Date(r.created_at).toISOString().slice(0,10); byDate[d]=(byDate[d]||0)+r.amount_thb; });
    return res.status(200).json({
      totalDonated, totalOrders,
      leopardsProtected: Math.floor(totalDonated/1500)+127,
      hectaresProtected: Math.floor(totalDonated/8)+3420,
      artisansSupported: 47,
      byCountry: Object.entries(byCountry).map(([country,amount])=>({country,amount})),
      byCategory: Object.entries(byCategory).map(([category,amount])=>({category,amount})),
      byDate: Object.entries(byDate).map(([date,amount])=>({date,amount})).sort((a,b)=>a.date.localeCompare(b.date)).slice(-14),
      recent: (ledger||[]).slice(0,6)
    });
  }catch(err){ res.status(500).json({error:err.message}); }
}
