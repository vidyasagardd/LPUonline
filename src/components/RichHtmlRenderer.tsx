import React from 'react';
import { stripUnsafeHtmlTags } from '../utils/blogCodec';

export interface LeadFormBlockConfig {
  heading?: string;
  subtext?: string;
  buttonText?: string;
}

interface RichHtmlRendererProps {
  html: string;
  renderCtaBlock?: () => React.ReactNode;
  renderLeadFormBlock?: (config?: LeadFormBlockConfig) => React.ReactNode;
}

const ALLOWED_TAGS = new Set([
  'h2',
  'h3',
  'h4',
  'p',
  'strong',
  'b',
  'em',
  'i',
  'u',
  'ul',
  'ol',
  'li',
  'blockquote',
  'a',
  'img',
  'table',
  'thead',
  'tbody',
  'tr',
  'th',
  'td',
  'br',
  'hr',
  'span',
  'div',
]);

function isSafeUrl(
  url: string,
  allowRelativePath = true,
  options: { allowRasterDataImage?: boolean; allowMailTel?: boolean } = {}
): boolean {
  const normalized = (url || '').replace(/[\u0000-\u0020\u007f]+/g, '').trim();
  if (!normalized) return false;
  if (allowRelativePath && (normalized.startsWith('/') || normalized.startsWith('#'))) {
    return !normalized.startsWith('//');
  }
  if (
    options.allowRasterDataImage &&
    /^data:image\/(png|jpeg|jpg|webp|gif);base64,[a-z0-9+/=]+$/i.test(normalized)
  ) {
    return true;
  }
  try {
    const parsed = new URL(normalized);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') return true;
    if (
      options.allowMailTel &&
      (parsed.protocol === 'mailto:' || parsed.protocol === 'tel:')
    ) {
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

function getSafeTextAlign(styleStr: string): React.CSSProperties | undefined {
  const match = styleStr.match(/text-align\s*:\s*(left|center|right|justify)/i);
  if (match) {
    return { textAlign: match[1].toLowerCase() as React.CSSProperties['textAlign'] };
  }
  return undefined;
}

function domNodeToReact(
  node: ChildNode,
  key: string,
  renderLeadFormBlock?: (config?: LeadFormBlockConfig) => React.ReactNode
): React.ReactNode {
  if (node.nodeType === Node.TEXT_NODE) {
    return node.textContent;
  }
  if (node.nodeType !== Node.ELEMENT_NODE) {
    return null;
  }

  const el = node as HTMLElement;
  const tag = el.tagName.toLowerCase();

  if (el.getAttribute('data-lead-form') === '1' && renderLeadFormBlock) {
    const heading = el.getAttribute('data-heading') || undefined;
    const subtextAttr = el.getAttribute('data-subtext');
    const subtext = subtextAttr !== null ? subtextAttr : undefined;
    const buttonText = el.getAttribute('data-button') || undefined;
    return (
      <React.Fragment key={key}>
        {renderLeadFormBlock({ heading, subtext, buttonText })}
      </React.Fragment>
    );
  }

  if (!ALLOWED_TAGS.has(tag)) {
    return Array.from(el.childNodes).map((child, idx) =>
      domNodeToReact(child, `${key}-u-${idx}`, renderLeadFormBlock)
    );
  }

  const children = Array.from(el.childNodes).map((child, idx) =>
    domNodeToReact(child, `${key}-${idx}`, renderLeadFormBlock)
  );

  const alignStyle = getSafeTextAlign(el.getAttribute('style') || '');
  const rawId = el.getAttribute('id') || '';
  const idAttr = rawId ? rawId.replace(/[^a-zA-Z0-9_-]/g, '') || undefined : undefined;

  switch (tag) {
    case 'h2':
      return (
        <h2
          key={key}
          id={idAttr}
          style={alignStyle}
          className="font-display text-xl sm:text-2xl font-bold text-zinc-900 mt-8 mb-3 scroll-mt-24"
        >
          {children}
        </h2>
      );
    case 'h3':
      return (
        <h3
          key={key}
          id={idAttr}
          style={alignStyle}
          className="font-display text-lg sm:text-xl font-bold text-zinc-900 mt-6 mb-2.5 scroll-mt-24"
        >
          {children}
        </h3>
      );
    case 'h4':
      return (
        <h4
          key={key}
          id={idAttr}
          style={alignStyle}
          className="font-display text-base font-bold text-zinc-900 mt-5 mb-2 scroll-mt-24"
        >
          {children}
        </h4>
      );
    case 'p':
      return (
        <p
          key={key}
          style={alignStyle}
          className="text-sm sm:text-base text-zinc-700 leading-relaxed mb-4"
        >
          {children}
        </p>
      );
    case 'strong':
    case 'b':
      return (
        <strong key={key} className="font-bold text-zinc-900">
          {children}
        </strong>
      );
    case 'em':
    case 'i':
      return (
        <em key={key} className="italic">
          {children}
        </em>
      );
    case 'u':
      return (
        <u key={key} className="underline">
          {children}
        </u>
      );
    case 'ul':
      return (
        <ul
          key={key}
          className="list-disc pl-6 space-y-2 text-sm sm:text-base text-zinc-700 mb-5"
        >
          {children}
        </ul>
      );
    case 'ol':
      return (
        <ol
          key={key}
          className="list-decimal pl-6 space-y-2 text-sm sm:text-base text-zinc-700 mb-5"
        >
          {children}
        </ol>
      );
    case 'li':
      return (
        <li key={key} className="leading-relaxed">
          {children}
        </li>
      );
    case 'blockquote':
      return (
        <blockquote
          key={key}
          className="my-5 p-4 rounded-lg bg-zinc-50 border border-zinc-200 text-sm sm:text-base text-zinc-700 italic"
        >
          {children}
        </blockquote>
      );
    case 'a': {
      const rawHref = el.getAttribute('href') || '#';
      const safeHref = isSafeUrl(rawHref, true, { allowMailTel: true }) ? rawHref : '#';
      const isExternal = safeHref.startsWith('http');
      return (
        <a
          key={key}
          href={safeHref}
          target={isExternal ? '_blank' : undefined}
          rel={isExternal ? 'noopener noreferrer' : undefined}
          className="text-[#F37321] font-semibold underline underline-offset-2 hover:text-[#dc6214]"
        >
          {children}
        </a>
      );
    }
    case 'img': {
      const rawSrc = el.getAttribute('src') || '';
      if (!isSafeUrl(rawSrc, true, { allowRasterDataImage: true })) return null;
      const alt = el.getAttribute('alt') || 'LPU Online Article Visual';
      const title = el.getAttribute('title') || undefined;
      return (
        <figure key={key} className="my-6">
          <img
            src={rawSrc}
            alt={alt}
            title={title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="w-full rounded-xl border border-zinc-200 object-cover max-h-[460px]"
          />
          {alt && (
            <figcaption className="text-xs text-zinc-500 mt-2 text-center">
              {alt}
            </figcaption>
          )}
        </figure>
      );
    }
    case 'table':
      return (
        <div key={key} className="my-6 overflow-x-auto border border-zinc-200 rounded-xl">
          <table className="w-full text-left border-collapse text-sm">{children}</table>
        </div>
      );
    case 'thead':
      return (
        <thead key={key} className="bg-zinc-50 border-b border-zinc-200 text-xs font-bold text-zinc-700">
          {children}
        </thead>
      );
    case 'tbody':
      return (
        <tbody key={key} className="divide-y divide-zinc-200 text-zinc-700">
          {children}
        </tbody>
      );
    case 'tr':
      return <tr key={key}>{children}</tr>;
    case 'th':
      return <th key={key} className="py-3 px-4">{children}</th>;
    case 'td':
      return <td key={key} className="py-3 px-4">{children}</td>;
    case 'br':
      return <br key={key} />;
    case 'hr':
      return <hr key={key} className="my-6 border-zinc-200" />;
    default:
      return (
        <div key={key} style={alignStyle}>
          {children}
        </div>
      );
  }
}

export const RichHtmlRenderer: React.FC<RichHtmlRendererProps> = ({
  html,
  renderCtaBlock,
  renderLeadFormBlock,
}) => {
  const sanitized = stripUnsafeHtmlTags(html || '');

  // Split around special CTA / Lead Form shortcodes cleanly
  const segments = sanitized.split(
    /(\[\[APPLY_NOW_CTA\]\]|\[\[LEAD_FORM_BLOCK\]\]|\[APPLY_NOW_CTA\]|\[LEAD_FORM_BLOCK\])/g
  );

  const renderHtmlSegment = (chunk: string, chunkIdx: number) => {
    const trimmed = chunk.trim();
    if (!trimmed) return null;

    if (typeof DOMParser === 'undefined') {
      return (
        <p key={`fallback-${chunkIdx}`} className="text-sm text-zinc-700 whitespace-pre-line">
          {trimmed.replace(/<[^>]+>/g, ' ')}
        </p>
      );
    }

    const parser = new DOMParser();
    const doc = parser.parseFromString(`<div>${trimmed}</div>`, 'text/html');
    const container = doc.body.firstElementChild;
    if (!container) return null;

    return (
      <React.Fragment key={`seg-${chunkIdx}`}>
        {Array.from(container.childNodes).map((node, idx) =>
          domNodeToReact(node, `c-${chunkIdx}-${idx}`, renderLeadFormBlock)
        )}
      </React.Fragment>
    );
  };

  return (
    <div className="lpu-rich-article">
      {segments.map((seg, idx) => {
        if (seg === '[[APPLY_NOW_CTA]]' || seg === '[APPLY_NOW_CTA]') {
          return renderCtaBlock ? (
            <React.Fragment key={`cta-${idx}`}>{renderCtaBlock()}</React.Fragment>
          ) : null;
        }
        if (seg === '[[LEAD_FORM_BLOCK]]' || seg === '[LEAD_FORM_BLOCK]') {
          return renderLeadFormBlock ? (
            <React.Fragment key={`lead-${idx}`}>{renderLeadFormBlock()}</React.Fragment>
          ) : null;
        }
        return renderHtmlSegment(seg, idx);
      })}
    </div>
  );
};
