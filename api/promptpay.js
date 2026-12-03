import QRCode from 'qrcode';

const PROMPTPAY_ID = '0981234567';

function tlv(id, value) {
  const len = String(value.length).padStart(2, '0');
  return `${id}${len}${value}`;
}

function crc16Ccitt(payload) {
  let crc = 0xffff;
  for (let i = 0; i < payload.length; i += 1) {
    crc ^= payload.charCodeAt(i) << 8;
    for (let bit = 0; bit < 8; bit += 1) {
      if ((crc & 0x8000) !== 0) {
        crc = ((crc << 1) ^ 0x1021) & 0xffff;
      } else {
        crc = (crc << 1) & 0xffff;
      }
    }
  }
  return crc.toString(16).toUpperCase().padStart(4, '0');
}

function formatPromptPayMobile(phone) {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('0')) {
    return `0066${digits.slice(1)}`;
  }
  return digits.padStart(13, '0');
}

function buildPromptPayPayload(phone, amountThb) {
  const merchantAccount =
    tlv('00', 'A000000677010111') +
    tlv('01', formatPromptPayMobile(phone));

  const body =
    tlv('00', '01') +
    tlv('01', '12') +
    tlv('29', merchantAccount) +
    tlv('58', 'TH') +
    tlv('53', '764') +
    tlv('54', amountThb.toFixed(2)) +
    '6304';

  return body + crc16Ccitt(body);
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  try {
    const { amount, currency = 'THB' } = req.body || {};
    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0 || numAmount > 100000000) {
      return res.status(400).json({ error: 'Invalid payment amount' });
    }

    const safeCurrency = typeof currency === 'string'
      ? currency.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3) || 'THB'
      : 'THB';

    const qrPayload = buildPromptPayPayload(PROMPTPAY_ID, numAmount);
    const qrDataUrl = await QRCode.toDataURL(qrPayload, {
      errorCorrectionLevel: 'M',
      margin: 2,
      width: 240,
      color: {
        dark: '#0F3D2E',
        light: '#FFFFFF',
      },
    });

    return res.status(200).json({
      qrPayload,
      qrDataUrl,
      promptPayId: '+66 98 123 4567',
      amount: Number(numAmount.toFixed(2)),
      currency: safeCurrency,
      expiresAt: new Date(Date.now() + 15 * 60000).toISOString(),
      instructions: 'Scan with Bangkok Bank, KBank, SCB, or any Thai PromptPay banking app',
    });
  } catch (err) {
    console.error('PromptPay error:', err);
    return res.status(500).json({ error: 'Failed to generate PromptPay QR' });
  }
}
