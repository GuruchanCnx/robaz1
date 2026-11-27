export default async function handler(req,res){
  res.setHeader('Access-Control-Allow-Origin','*');
  res.setHeader('Access-Control-Allow-Methods','POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers','Content-Type');
  if(req.method==='OPTIONS') return res.status(204).end();
  try{
    const { amount, currency } = req.body;
    // Generate PromptPay QR stub (EMVCo format simulation)
    const promptPayId = '006609812345678'; // Rosette Bazaar PromptPay ID
    const qrPayload = `00020101021229370016A00000067701011101130066${promptPayId}5802TH5303764540${amount.toFixed(2)}5802TH6304XXXX`;
    // Generate QR as data URL (simple placeholder - in production use promptpay-qr lib)
    const qrData = `PROMPTPAY:${promptPayId}:AMOUNT:${amount}:${currency}`;
    return res.status(200).json({
      qrPayload,
      qrData,
      promptPayId,
      amount,
      currency,
      expiresAt: new Date(Date.now()+15*60000).toISOString(),
      instructions: 'Scan with any Thai banking app to pay via PromptPay'
    });
  }catch(err){ res.status(500).json({error:err.message}); }
}
