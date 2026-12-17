import { isSafePreviewUrl } from './text-area-patterns-preview-sanitize.js';

function getAppendInlineMarkdown(
  text: string,
  parent: Node,
  doc: Document,
): void {
  // Tokenize images, links, inline code, strong, em safely as DOM nodes
  const tokenRegex =
    /!\[([^\]]*)\]\(([^)\s]+)\)|\[([^\]]+)\]\(([^)\s]+)\)|`([^`]+)`|\*\*([^*]+)\*\*|\*([^*]+)\*/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parent.appendChild(
        doc.createTextNode(text.slice(lastIndex, match.index)),
      );
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      appendInlineImage(match[1], match[2], doc, parent);
    } else if (match[3] !== undefined && match[4] !== undefined) {
      appendInlineLink(match[3], match[4], doc, parent);
    } else if (match[5] !== undefined) {
      const code = doc.createElement('code');
      code.textContent = match[5];
      parent.appendChild(code);
    } else if (match[6] !== undefined) {
      const strong = doc.createElement('strong');
      strong.textContent = match[6];
      parent.appendChild(strong);
    } else if (match[7] !== undefined) {
      const em = doc.createElement('em');
      em.textContent = match[7];
      parent.appendChild(em);
    }
    lastIndex = match.index + match[0].length;
  }
  if (lastIndex < text.length) {
    parent.appendChild(doc.createTextNode(text.slice(lastIndex)));
  }
}

/** Appends a safe image, or its alt text when the address is unsafe. */
function appendInlineImage(
  alt: string,
  src: string,
  doc: Document,
  parent: Node,
): void {
  if (isSafePreviewUrl(src, true)) {
    const img = doc.createElement('img');
    img.setAttribute('src', src);
    img.setAttribute('alt', alt);
    parent.appendChild(img);
  } else {
    parent.appendChild(doc.createTextNode(alt ? `[${alt}]` : ''));
  }
}

/** Appends a safe link, or its label when the address is unsafe. */
function appendInlineLink(
  label: string,
  href: string,
  doc: Document,
  parent: Node,
): void {
  if (isSafePreviewUrl(href, false)) {
    const anchor = doc.createElement('a');
    anchor.setAttribute('href', href);
    anchor.setAttribute('target', '_blank');
    anchor.setAttribute('rel', 'noopener noreferrer');
    anchor.textContent = label;
    parent.appendChild(anchor);
  } else {
    parent.appendChild(doc.createTextNode(label));
  }
}

/** Renders lightweight plain-text markdown safely into DOM nodes (no raw HTML execution). */
export function renderSafeMarkdownPreview(
  markdown: string,
  doc: Document,
): DocumentFragment {
  const fragment = doc.createDocumentFragment();
  if (!markdown.trim()) return fragment;

  const lines = markdown.replace(/\r\n?/g, '\n').split('\n');
  let i = 0;

  while (i < lines.length) {
    const line = lines[i]!;
    if (!line.trim()) {
      i += 1;
      continue;
    }

    if (line.trim().startsWith('```')) {
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i]!.trim().startsWith('```')) {
        codeLines.push(lines[i]!);
        i += 1;
      }
      if (i < lines.length) i += 1;
      const pre = doc.createElement('pre');
      const code = doc.createElement('code');
      code.textContent = codeLines.join('\n');
      pre.appendChild(code);
      fragment.appendChild(pre);
      continue;
    }

    const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
    if (headingMatch) {
      const level = headingMatch[1]!.length;
      const heading = doc.createElement(`h${level}`);
      getAppendInlineMarkdown(headingMatch[2]!, heading, doc);
      fragment.appendChild(heading);
      i += 1;
      continue;
    }

    if (line.startsWith('> ')) {
      const quote = doc.createElement('blockquote');
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i]!.startsWith('> ')) {
        quoteLines.push(lines[i]!.slice(2));
        i += 1;
      }
      getAppendInlineMarkdown(quoteLines.join(' '), quote, doc);
      fragment.appendChild(quote);
      continue;
    }

    if (/^[-*+]\s+/.test(line)) {
      const ul = doc.createElement('ul');
      while (i < lines.length && /^[-*+]\s+/.test(lines[i]!)) {
        const li = doc.createElement('li');
        getAppendInlineMarkdown(lines[i]!.replace(/^[-*+]\s+/, ''), li, doc);
        ul.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ul);
      continue;
    }

    if (/^\d+\.\s+/.test(line)) {
      const ol = doc.createElement('ol');
      while (i < lines.length && /^\d+\.\s+/.test(lines[i]!)) {
        const li = doc.createElement('li');
        getAppendInlineMarkdown(lines[i]!.replace(/^\d+\.\s+/, ''), li, doc);
        ol.appendChild(li);
        i += 1;
      }
      fragment.appendChild(ol);
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i]!.trim() &&
      !lines[i]!.trim().startsWith('```') &&
      !/^#{1,6}\s+/.test(lines[i]!) &&
      !lines[i]!.startsWith('> ') &&
      !/^[-*+]\s+/.test(lines[i]!) &&
      !/^\d+\.\s+/.test(lines[i]!)
    ) {
      paraLines.push(lines[i]!);
      i += 1;
    }
    const p = doc.createElement('p');
    getAppendInlineMarkdown(paraLines.join(' '), p, doc);
    fragment.appendChild(p);
  }

  return fragment;
}
