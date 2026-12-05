import crypto from 'node:crypto';
import { verifyFirebaseIdToken } from './lib/firebaseAuth.js';

const VALID_ID_RE = /^[a-zA-Z0-9_-]{1,128}$/;
const VALID_STATUSES = new Set(['pending', 'paid', 'fulfilled', 'cancelled']);

function sanitizeOrderInput(raw) {
  const id = typeof raw?.id === 'string' && VALID_ID_RE.test(raw.id) ? raw.id : null;
  if (!id) return null;

  const status = VALID_STATUSES.has(raw?.status) ? raw.status : 'paid';
  const shippingCountry =
    typeof raw?.shipping_country === 'string' && raw.shipping_country.trim()
      ? raw.shipping_country.trim().slice(0, 100)
      : 'Thailand';
  const parsedDate = raw?.created_at ? Date.parse(String(raw.created_at)) : NaN;
  const createdAtMs = Number.isFinite(parsedDate) ? parsedDate : Date.now();

  return { id, status, shippingCountry, createdAtMs };
}

function buildTrackingRecord(order) {
  const hash = crypto
    .createHash('sha256')
    .update(order.id)
    .digest('hex')
    .slice(0, 8)
    .toUpperCase();
  const trackingNumber = `RB-${hash}`;
  const isDomestic = order.shippingCountry.toLowerCase() === 'thailand';
  const carrier = isDomestic ? 'Thailand Post EMS Atelier' : 'DHL Express Worldwide';

  if (order.status === 'cancelled') {
    return {
      orderId: order.id,
      trackingNumber,
      carrier,
      currentStage: 'Cancelled',
      location: 'Bangkok Flagship Atelier',
      estimatedDelivery: 'Cancelled',
      lastUpdated: new Date().toISOString(),
      steps: [
        { stage: 'Processing', completed: false, active: false, detail: 'Order cancelled prior to dispatch' },
        { stage: 'In Transit', completed: false, active: false, detail: 'Dispatch halted' },
        { stage: 'Delivered', completed: false, active: false, detail: 'Not applicable' },
      ],
    };
  }

  const elapsedSec = Math.max(0, (Date.now() - order.createdAtMs) / 1000);
  let stageIdx = 0; // 0: Processing, 1: In Transit, 2: Delivered

  if (order.status === 'fulfilled') {
    stageIdx = 2;
  } else if (order.status === 'pending') {
    stageIdx = 0;
  } else if (elapsedSec >= 90) {
    stageIdx = 2;
  } else if (elapsedSec >= 25) {
    stageIdx = 1;
  } else {
    stageIdx = 0;
  }

  const stages = ['Processing', 'In Transit', 'Delivered'];
  const currentStage = stages[stageIdx];
  const location =
    stageIdx === 0
      ? 'Bangkok Flagship Atelier (Quality & Silk Wrap)'
      : stageIdx === 1
        ? isDomestic
          ? 'Suvarnabhumi Domestic Hub → Local Courier'
          : `Bangkok International Hub → ${order.shippingCountry} Customs`
        : `Delivered • ${order.shippingCountry}`;

  const etaMs = order.createdAtMs + (isDomestic ? 2 : 4) * 86400000;
  const estimatedDelivery =
    stageIdx === 2
      ? 'Delivered'
      : new Date(etaMs).toLocaleDateString('en-GB', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        });

  const steps = [
    {
      stage: 'Processing',
      completed: stageIdx > 0,
      active: stageIdx === 0,
      detail: 'Atelier inspection & silk presentation packaging',
    },
    {
      stage: 'In Transit',
      completed: stageIdx > 1,
      active: stageIdx === 1,
      detail: `Courier en route via ${carrier}`,
    },
    {
      stage: 'Delivered',
      completed: stageIdx === 2,
      active: stageIdx === 2,
      detail: `Signed arrival in ${order.shippingCountry}`,
    },
  ];

  return {
    orderId: order.id,
    trackingNumber,
    carrier,
    currentStage,
    location,
    estimatedDelivery,
    lastUpdated: new Date().toISOString(),
    steps,
  };
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const verified = await verifyFirebaseIdToken(req.headers?.authorization);
    if (!verified) {
      return res.status(401).json({ error: 'Authentication required to view order tracking' });
    }

    if (req.method === 'GET') {
      const single = sanitizeOrderInput({
        id: req.query?.orderId,
        status: req.query?.status,
        shipping_country: req.query?.country,
        created_at: req.query?.createdAt,
      });
      if (!single) {
        return res.status(400).json({ error: 'Valid orderId is required' });
      }
      return res.status(200).json({ tracking: buildTrackingRecord(single) });
    }

    const rawOrders = Array.isArray(req.body?.orders) ? req.body.orders.slice(0, 50) : [];
    const trackingByOrderId = {};
    for (const raw of rawOrders) {
      const clean = sanitizeOrderInput(raw);
      if (clean) {
        trackingByOrderId[clean.id] = buildTrackingRecord(clean);
      }
    }

    return res.status(200).json({
      trackingByOrderId,
      refreshedAt: new Date().toISOString(),
    });
  } catch (err) {
    console.error('Tracking API error:', err);
    return res.status(500).json({ error: 'Failed to retrieve tracking updates' });
  }
}
