const ALLOWED_TAGS = new Set([
  'P',
  'BR',
  'STRONG',
  'B',
  'EM',
  'I',
  'U',
  'H2',
  'H3',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'A',
  'IMG',
  'DIV',
  'SPAN',
]);

export function isSafeUrl(raw: string, allowRelative = true): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return false;
  if (allowRelative && (trimmed.startsWith('/uploads/') || trimmed.startsWith('/images/'))) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, 'https://rosette.bazaar');
    if (allowRelative && parsed.origin === 'https://rosette.bazaar' && trimmed.startsWith('/')) {
      return true;
    }
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function stripHtml(input: string): string {
  if (!input) return '';
  if (!input.includes('<')) return input.trim();
  if (typeof DOMParser === 'undefined') {
    return input.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  }
  const doc = new DOMParser().parseFromString(input, 'text/html');
  return (doc.body.textContent || '').replace(/\s+/g, ' ').trim();
}

export function sanitizeHtml(input: string): string {
  if (!input) return '';
  if (typeof DOMParser === 'undefined') {
    return stripHtml(input);
  }
  const doc = new DOMParser().parseFromString(input, 'text/html');

  function cleanNode(node: Node): Node | null {
    if (node.nodeType === Node.TEXT_NODE) {
      return document.createTextNode(node.textContent || '');
    }
    if (node.nodeType !== Node.ELEMENT_NODE) {
      return null;
    }
    const el = node as HTMLElement;
    const tag = el.tagName.toUpperCase();
    if (!ALLOWED_TAGS.has(tag)) {
      const frag = document.createDocumentFragment();
      el.childNodes.forEach((child) => {
        const cleaned = cleanNode(child);
        if (cleaned) frag.appendChild(cleaned);
      });
      return frag;
    }

    const cleanEl = document.createElement(tag.toLowerCase());
    if (tag === 'A') {
      const href = el.getAttribute('href') || '';
      if (isSafeUrl(href, true)) {
        cleanEl.setAttribute('href', href.trim());
        cleanEl.setAttribute('target', '_blank');
        cleanEl.setAttribute('rel', 'noopener noreferrer');
      }
    } else if (tag === 'IMG') {
      const src = el.getAttribute('src') || '';
      if (isSafeUrl(src, true)) {
        cleanEl.setAttribute('src', src.trim());
        cleanEl.setAttribute('alt', (el.getAttribute('alt') || 'Atelier detail').slice(0, 140));
        cleanEl.setAttribute('referrerpolicy', 'no-referrer');
      } else {
        return null;
      }
    }

    el.childNodes.forEach((child) => {
      const cleaned = cleanNode(child);
      if (cleaned) cleanEl.appendChild(cleaned);
    });
    return cleanEl;
  }

  const wrapper = document.createElement('div');
  doc.body.childNodes.forEach((child) => {
    const cleaned = cleanNode(child);
    if (cleaned) wrapper.appendChild(cleaned);
  });
  return wrapper.innerHTML;
}
