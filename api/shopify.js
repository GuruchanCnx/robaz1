import { verifyFirebaseIdToken } from './lib/firebaseAuth.js';

const DEFAULT_API_VERSION = '2025-01';
const VARIANT_GID_RE = /^gid:\/\/shopify\/ProductVariant\/\d+$/;
const DOMAIN_RE = /^[a-z0-9][a-z0-9.-]*\.[a-z]{2,}$/i;

const COUNTRY_TO_ISO = {
  Thailand: 'TH',
  France: 'FR',
  USA: 'US',
  UK: 'GB',
  Singapore: 'SG',
  Japan: 'JP',
  UAE: 'AE',
};

function getShopifyConfig() {
  const rawDomain = String(process.env.SHOPIFY_STORE_DOMAIN || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/\/.*$/, '')
    .toLowerCase();
  const token = String(process.env.SHOPIFY_STOREFRONT_TOKEN || '').trim();
  const apiVersion = String(process.env.SHOPIFY_API_VERSION || DEFAULT_API_VERSION)
    .trim()
    .replace(/[^0-9a-zA-Z-]/g, '') || DEFAULT_API_VERSION;

  const validDomain = rawDomain && DOMAIN_RE.test(rawDomain) ? rawDomain : '';
  return {
    configured: Boolean(validDomain && token),
    storeDomain: validDomain,
    storefrontToken: token,
    apiVersion,
  };
}

async function shopifyGraphql(config, query, variables = {}) {
  const endpoint = `https://${config.storeDomain}/api/${config.apiVersion}/graphql.json`;
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'X-Shopify-Storefront-Access-Token': config.storefrontToken,
    },
    body: JSON.stringify({ query, variables }),
  });

  const json = await res.json().catch(() => null);
  if (!res.ok) {
    const detail = json?.errors?.[0]?.message || `Shopify HTTP ${res.status}`;
    throw new Error(detail);
  }
  if (Array.isArray(json?.errors) && json.errors.length > 0) {
    throw new Error(json.errors[0]?.message || 'Shopify GraphQL error');
  }
  return json?.data;
}

const PRODUCTS_QUERY = `
  query StorefrontCatalog($first: Int!) {
    products(first: $first) {
      edges {
        node {
          id
          title
          handle
          availableForSale
          variants(first: 5) {
            edges {
              node {
                id
                title
                availableForSale
                price {
                  amount
                  currencyCode
                }
              }
            }
          }
        }
      }
    }
  }
`;

const CART_CREATE_MUTATION = `
  mutation CreateCheckoutCart($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        checkoutUrl
        totalQuantity
      }
      userErrors {
        field
        message
      }
    }
  }
`;

function normalizeTitle(val) {
  return String(val || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

export default async function handler(req, res) {
  if (req.method === 'OPTIONS') return res.status(204).end();

  const config = getShopifyConfig();

  if (req.method === 'GET') {
    const action = String(req.query?.action || 'status');
    if (action === 'status') {
      return res.status(200).json({
        configured: config.configured,
        storeDomain: config.configured ? config.storeDomain : null,
      });
    }

    if (action === 'products') {
      if (!config.configured) {
        return res.status(200).json({ configured: false, products: [] });
      }
      try {
        const data = await shopifyGraphql(config, PRODUCTS_QUERY, { first: 50 });
        const products = (data?.products?.edges || []).map(({ node }) => {
          const firstVariant = node.variants?.edges?.[0]?.node;
          return {
            id: node.id,
            title: node.title,
            handle: node.handle,
            availableForSale: node.availableForSale,
            variantId: firstVariant?.id || null,
            price: firstVariant?.price?.amount || null,
            currencyCode: firstVariant?.price?.currencyCode || null,
          };
        });
        return res.status(200).json({ configured: true, storeDomain: config.storeDomain, products });
      } catch (err) {
        console.error('Shopify products fetch error:', err);
        return res.status(502).json({ error: err instanceof Error ? err.message : 'Failed to reach Shopify Storefront API' });
      }
    }

    return res.status(400).json({ error: 'Unsupported action' });
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  if (!config.configured) {
    return res.status(200).json({
      configured: false,
      message: 'Shopify environment variables are not configured yet',
    });
  }

  try {
    // Verify caller identity when Authorization header is provided
    if (req.headers?.authorization) {
      const verified = await verifyFirebaseIdToken(req.headers.authorization);
      if (!verified) {
        return res.status(401).json({ error: 'Invalid authentication token' });
      }
    }

    const { items, email, country, orderId } = req.body || {};
    if (!Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ error: 'Cart items are required' });
    }

    // Fetch Shopify products to match items without hardcoded variant IDs
    const needsLookup = items.some((item) => !VARIANT_GID_RE.test(String(item?.variantId || '')));
    let shopifyProducts = [];
    if (needsLookup) {
      const catalogData = await shopifyGraphql(config, PRODUCTS_QUERY, { first: 50 });
      shopifyProducts = (catalogData?.products?.edges || []).map(({ node }) => node);
    }

    const lines = [];
    const unmatchedTitles = [];

    for (const item of items.slice(0, 50)) {
      const quantity = Math.max(1, Math.min(99, Math.floor(Number(item?.quantity) || 1)));
      const explicitVariantId = String(item?.variantId || '').trim();
      if (VARIANT_GID_RE.test(explicitVariantId)) {
        lines.push({ merchandiseId: explicitVariantId, quantity });
        continue;
      }

      const targetTitle = normalizeTitle(item?.title_en);
      const matched = shopifyProducts.find((p) => {
        const pTitle = normalizeTitle(p.title);
        return pTitle === targetTitle || (targetTitle && pTitle.includes(targetTitle));
      });
      const fallbackVariantId = matched?.variants?.edges?.[0]?.node?.id;
      if (fallbackVariantId) {
        lines.push({ merchandiseId: fallbackVariantId, quantity });
      } else {
        unmatchedTitles.push(String(item?.title_en || 'Item'));
      }
    }

    if (lines.length === 0) {
      return res.status(422).json({
        configured: true,
        error: 'No matching products were found in your Shopify catalog yet',
        unmatchedTitles,
      });
    }

    const countryCode = COUNTRY_TO_ISO[String(country || '').trim()] || 'TH';
    const buyerIdentity = { countryCode };
    if (typeof email === 'string' && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      buyerIdentity.email = email.trim();
    }

    const cartRes = await shopifyGraphql(config, CART_CREATE_MUTATION, {
      input: {
        lines,
        buyerIdentity,
        note: orderId
          ? `Rosette Bazaar Order #${String(orderId).slice(0, 24)} — 3% Leopard Preservation Fund`
          : 'Rosette Bazaar — 3% Leopard Preservation Fund',
      },
    });

    const userErrors = cartRes?.cartCreate?.userErrors || [];
    if (userErrors.length > 0) {
      return res.status(400).json({
        configured: true,
        error: userErrors.map((e) => e.message).join('; '),
      });
    }

    const cart = cartRes?.cartCreate?.cart;
    if (!cart?.checkoutUrl) {
      return res.status(502).json({ configured: true, error: 'Shopify did not return a checkout URL' });
    }

    return res.status(200).json({
      configured: true,
      checkoutUrl: cart.checkoutUrl,
      cartId: cart.id,
      matchedLines: lines.length,
      unmatchedTitles,
    });
  } catch (err) {
    console.error('Shopify checkout error:', err);
    return res.status(502).json({
      configured: true,
      error: err instanceof Error ? err.message : 'Failed to create Shopify checkout',
    });
  }
}
