import { createElement, Fragment, type ReactNode } from 'react';
import { isSafeUrl, stripHtml } from '../lib/sanitizeHtml';

interface SafeRichTextProps {
  html: string;
  className?: string;
}

function renderDomNode(node: Node, key: string): ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();
  const children = Array.from(el.childNodes).map((child, idx) => renderDomNode(child, `${key}-${idx}`));

  switch (tag) {
    case 'p':
      return <p key={key} className="mb-3 last:mb-0">{children}</p>;
    case 'br':
      return <br key={key} />;
    case 'strong':
    case 'b':
      return <strong key={key} className="font-semibold text-[#0F3D2E]">{children}</strong>;
    case 'em':
    case 'i':
      return <em key={key}>{children}</em>;
    case 'u':
      return <u key={key}>{children}</u>;
    case 'h2':
      return <h2 key={key} className="font-display text-xl font-semibold text-[#0F3D2E] mt-4 mb-2">{children}</h2>;
    case 'h3':
      return <h3 key={key} className="font-display text-lg font-semibold text-[#0F3D2E] mt-3 mb-1.5">{children}</h3>;
    case 'blockquote':
      return <blockquote key={key} className="border-l-2 border-[#C9A86A] pl-3 italic text-[#0F3D2E]/80 my-3">{children}</blockquote>;
    case 'ul':
      return <ul key={key} className="list-disc pl-5 space-y-1 my-2">{children}</ul>;
    case 'ol':
      return <ol key={key} className="list-decimal pl-5 space-y-1 my-2">{children}</ol>;
    case 'li':
      return <li key={key}>{children}</li>;
    case 'a': {
      const href = el.getAttribute('href') || '';
      if (!isSafeUrl(href, true)) {
        return <Fragment key={key}>{children}</Fragment>;
      }
      return (
        <a key={key} href={href.trim()} target="_blank" rel="noopener noreferrer" className="text-[#0F3D2E] underline decoration-[#C9A86A] hover:text-[#1A5C45]">
          {children}
        </a>
      );
    }
    case 'img': {
      const src = el.getAttribute('src') || '';
      if (!isSafeUrl(src, true)) return null;
      return (
        <img
          key={key}
          src={src.trim()}
          alt={(el.getAttribute('alt') || 'Atelier detail').slice(0, 140)}
          referrerPolicy="no-referrer"
          className="rounded-2xl my-3 max-h-64 w-full object-cover border border-[#C9A86A]/15"
        />
      );
    }
    case 'div':
    case 'span':
      return createElement(tag, { key }, children);
    default:
      return <Fragment key={key}>{children}</Fragment>;
  }
}

export default function SafeRichText({ html, className = '' }: SafeRichTextProps) {
  if (!html) return null;
  if (!html.includes('<')) {
    return <p className={className}>{html}</p>;
  }
  if (typeof DOMParser === 'undefined') {
    return <p className={className}>{stripHtml(html)}</p>;
  }

  const doc = new DOMParser().parseFromString(html, 'text/html');
  const nodes = Array.from(doc.body.childNodes).map((child, idx) => renderDomNode(child, `rt-${idx}`));
  return <div className={className}>{nodes}</div>;
}
