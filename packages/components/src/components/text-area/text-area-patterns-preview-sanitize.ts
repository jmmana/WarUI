// ---------------------------------------------------------------------------
// F02 — Safe Markdown / HTML Preview Sanitizer & Renderer
// ---------------------------------------------------------------------------

const ALLOWED_PREVIEW_TAGS = new Set([
  'P',
  'BR',
  'HR',
  'STRONG',
  'B',
  'EM',
  'I',
  'DEL',
  'S',
  'CODE',
  'PRE',
  'BLOCKQUOTE',
  'UL',
  'OL',
  'LI',
  'H1',
  'H2',
  'H3',
  'H4',
  'H5',
  'H6',
  'A',
  'IMG',
  'SPAN',
  'DIV',
]);

const STRIP_CONTENT_TAGS = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'SVG',
  'MATH',
  'TEMPLATE',
  'NOSCRIPT',
  'FORM',
  'INPUT',
  'TEXTAREA',
  'BUTTON',
]);

/** Is safe preview url for the text area. */
export function isSafePreviewUrl(
  rawUrl: string,
  allowDataImage = false,
): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  if (
    allowDataImage &&
    /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(trimmed)
  ) {
    return true;
  }
  try {
    const parsed = new URL(trimmed, 'https://example.invalid');
    return (
      parsed.protocol === 'http:' ||
      parsed.protocol === 'https:' ||
      parsed.protocol === 'mailto:'
    );
  } catch {
    return false;
  }
}

/** Resolves every child of a node into the target parent. */
function resolveChildNodesInto(
  source: Node,
  targetParent: Node,
  doc: Document,
): void {
  for (const child of Array.from(source.childNodes)) {
    resolveNodeInto(child, targetParent, doc);
  }
}

function resolveNodeInto(
  source: Node,
  targetParent: Node,
  doc: Document,
): void {
  if (source.nodeType === 3 /* TEXT_NODE */) {
    targetParent.appendChild(doc.createTextNode(source.textContent ?? ''));
    return;
  }
  if (source.nodeType !== 1 /* ELEMENT_NODE */) {
    resolveChildNodesInto(source, targetParent, doc);
    return;
  }

  const el = source as Element;
  const tag = el.tagName.toUpperCase();
  if (STRIP_CONTENT_TAGS.has(tag)) {
    return;
  }

  if (!ALLOWED_PREVIEW_TAGS.has(tag)) {
    resolveChildNodesInto(el, targetParent, doc);
    return;
  }

  const clean = doc.createElement(tag.toLowerCase());
  if (tag === 'A') {
    const href = el.getAttribute('href') ?? '';
    if (isSafePreviewUrl(href, false)) {
      clean.setAttribute('href', href.trim());
      clean.setAttribute('target', '_blank');
      clean.setAttribute('rel', 'noopener noreferrer');
    }
  } else if (tag === 'IMG') {
    const src = el.getAttribute('src') ?? '';
    const alt = el.getAttribute('alt') ?? '';
    if (isSafePreviewUrl(src, true)) {
      clean.setAttribute('src', src.trim());
      clean.setAttribute('alt', alt);
    } else {
      targetParent.appendChild(
        doc.createTextNode(alt ? `[image: ${alt}]` : ''),
      );
      return;
    }
  }

  resolveChildNodesInto(el, clean, doc);
  targetParent.appendChild(clean);
}

/** Sanitizes host-supplied HTML string or DOM Node into a safe DocumentFragment. */
export function resolvePreviewContent(
  input: string | Node,
  doc: Document,
): DocumentFragment {
  const fragment = doc.createDocumentFragment();
  if (typeof input !== 'string') {
    resolveNodeInto(input, fragment, doc);
    return fragment;
  }

  const parser = typeof DOMParser !== 'undefined' ? new DOMParser() : null;
  if (parser) {
    const parsed = parser.parseFromString(input, 'text/html');
    for (const child of Array.from(parsed.body.childNodes)) {
      resolveNodeInto(child, fragment, doc);
    }
    return fragment;
  }

  const template = doc.createElement('template');
  template.innerHTML = input;
  for (const child of Array.from(template.content.childNodes)) {
    resolveNodeInto(child, fragment, doc);
  }
  return fragment;
}
