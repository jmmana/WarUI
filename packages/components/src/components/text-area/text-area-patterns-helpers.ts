import { countText, countWords, countLines } from './text-area-helpers.js';

export type WarTextAreaPattern =
  | 'chat'
  | 'comment'
  | 'ticket'
  | 'sms'
  | 'email'
  | 'review'
  | 'note'
  | 'code'
  | 'bio'
  | 'inline';

export type WarTextAreaSubmitAs =
  | 'text'
  | 'trimmed'
  | 'json'
  | 'lines'
  | 'file';

export type WarTextAreaPreviewMode = 'write' | 'preview';

export interface WarTextAreaPromptItem {
  id: string;
  label: string;
  hint?: string;
  snippet?: string;
  keywords?: readonly string[];
  match?: string | RegExp;
  completed?: boolean;
}

export interface WarTextAreaPromptStatus extends WarTextAreaPromptItem {
  done: boolean;
}

export interface WarTextAreaSmsRules {
  gsm7Single?: number;
  gsm7Concat?: number;
  ucs2Single?: number;
  ucs2Concat?: number;
  gsm7Charset?: string;
  gsm7ExtendedCharset?: string;
}

export interface WarTextAreaSmsAnalysis {
  encoding: 'gsm7' | 'ucs2';
  units: number;
  segments: number;
  remaining: number;
  perSegmentLimit: number;
  singleLimit: number;
  encodingSwitched: boolean;
}

export interface WarTextAreaReviewValue {
  rating: number;
  tags: readonly string[];
  text: string;
  complete: boolean;
}

export interface WarTextAreaNoteRules {
  maxTitleLength?: number;
  maxSummaryLength?: number;
  stripMarkdown?: boolean;
  fallbackTitle?: string;
}

export interface WarTextAreaNoteParts {
  title: string;
  summary: string;
  body: string;
}

export interface WarTextAreaLanguageItem {
  code: string;
  label: string;
  dir?: 'ltr' | 'rtl' | 'auto';
  required?: boolean;
}

export interface WarTextAreaBioSegment {
  kind: 'text' | 'link' | 'mention' | 'hashtag';
  text: string;
  href?: string;
}

export interface WarTextAreaDebugState {
  value: string;
  defaultValue: string;
  selectionStart: number;
  selectionEnd: number;
  selectedText: string;
  charCount: number;
  wordCount: number;
  lineCount: number;
  focused: boolean;
  disabled: boolean;
  readOnly: boolean;
  valid: boolean;
  validating: boolean;
  dirty: boolean;
  pristine: boolean;
  touched: boolean;
  errors: readonly string[];
  warnings: readonly string[];
  pattern: string;
  activeLanguage?: string;
  editing?: boolean;
  loading?: boolean;
  invalid?: boolean;
  hasError?: boolean;
  paused?: boolean;
  eventCount?: number;
  containerTier?: string;
  summarized?: boolean;
}

export const BUILTIN_TEXT_AREA_PATTERNS = new Set<string>([
  'chat',
  'comment',
  'ticket',
  'sms',
  'email',
  'review',
  'note',
  'code',
  'bio',
  'inline',
]);

export function isBuiltinPattern(
  pattern: string | undefined,
): WarTextAreaPattern | null {
  if (!pattern) return null;
  const normalized = pattern.trim().toLowerCase();
  return BUILTIN_TEXT_AREA_PATTERNS.has(normalized)
    ? (normalized as WarTextAreaPattern)
    : null;
}

export function normalizeSubmitAs(
  value: string | undefined,
): WarTextAreaSubmitAs {
  switch (value) {
    case 'trimmed':
    case 'json':
    case 'lines':
    case 'file':
      return value;
    default:
      return 'text';
  }
}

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

export function isSafePreviewUrl(rawUrl: string, allowDataImage = false): boolean {
  const trimmed = rawUrl.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') || trimmed.startsWith('#')) return true;
  if (allowDataImage && /^data:image\/(?:png|jpeg|jpg|gif|webp);base64,/i.test(trimmed)) {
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

function sanitizeNodeInto(
  source: Node,
  targetParent: Node,
  doc: Document,
): void {
  if (source.nodeType === 3 /* TEXT_NODE */) {
    targetParent.appendChild(doc.createTextNode(source.textContent ?? ''));
    return;
  }
  if (source.nodeType !== 1 /* ELEMENT_NODE */) {
    for (const child of Array.from(source.childNodes)) {
      sanitizeNodeInto(child, targetParent, doc);
    }
    return;
  }

  const el = source as Element;
  const tag = el.tagName.toUpperCase();
  if (STRIP_CONTENT_TAGS.has(tag)) {
    return;
  }

  if (!ALLOWED_PREVIEW_TAGS.has(tag)) {
    for (const child of Array.from(el.childNodes)) {
      sanitizeNodeInto(child, targetParent, doc);
    }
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
      targetParent.appendChild(doc.createTextNode(alt ? `[image: ${alt}]` : ''));
      return;
    }
  }

  for (const child of Array.from(el.childNodes)) {
    sanitizeNodeInto(child, clean, doc);
  }
  targetParent.appendChild(clean);
}

/** Sanitizes host-supplied HTML string or DOM Node into a safe DocumentFragment. */
export function sanitizePreviewContent(
  input: string | Node,
  doc: Document,
): DocumentFragment {
  const fragment = doc.createDocumentFragment();
  if (typeof input !== 'string') {
    sanitizeNodeInto(input, fragment, doc);
    return fragment;
  }

  const parser = typeof DOMParser !== 'undefined' ? new DOMParser() : null;
  if (parser) {
    const parsed = parser.parseFromString(input, 'text/html');
    for (const child of Array.from(parsed.body.childNodes)) {
      sanitizeNodeInto(child, fragment, doc);
    }
    return fragment;
  }

  const template = doc.createElement('template');
  template.innerHTML = input;
  for (const child of Array.from(template.content.childNodes)) {
    sanitizeNodeInto(child, fragment, doc);
  }
  return fragment;
}

function appendInlineMarkdown(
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
      parent.appendChild(doc.createTextNode(text.slice(lastIndex, match.index)));
    }
    if (match[1] !== undefined && match[2] !== undefined) {
      const alt = match[1];
      const src = match[2];
      if (isSafePreviewUrl(src, true)) {
        const img = doc.createElement('img');
        img.setAttribute('src', src);
        img.setAttribute('alt', alt);
        parent.appendChild(img);
      } else {
        parent.appendChild(doc.createTextNode(alt ? `[${alt}]` : ''));
      }
    } else if (match[3] !== undefined && match[4] !== undefined) {
      const label = match[3];
      const href = match[4];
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
      appendInlineMarkdown(headingMatch[2]!, heading, doc);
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
      appendInlineMarkdown(quoteLines.join(' '), quote, doc);
      fragment.appendChild(quote);
      continue;
    }

    if (/^[-*+]\s+/.test(line)) {
      const ul = doc.createElement('ul');
      while (i < lines.length && /^[-*+]\s+/.test(lines[i]!)) {
        const li = doc.createElement('li');
        appendInlineMarkdown(lines[i]!.replace(/^[-*+]\s+/, ''), li, doc);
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
        appendInlineMarkdown(lines[i]!.replace(/^\d+\.\s+/, ''), li, doc);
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
    appendInlineMarkdown(paraLines.join(' '), p, doc);
    fragment.appendChild(p);
  }

  return fragment;
}

// ---------------------------------------------------------------------------
// F03 — Support Ticket Prompts & Checklist
// ---------------------------------------------------------------------------

export function evaluateTicketPrompts(
  text: string,
  prompts: readonly WarTextAreaPromptItem[],
): readonly WarTextAreaPromptStatus[] {
  const lower = text.toLowerCase();
  return prompts.map((item) => {
    if (typeof item.completed === 'boolean') {
      return { ...item, done: item.completed };
    }
    if (item.match instanceof RegExp) {
      const flags = item.match.flags.replace('g', '');
      const re = new RegExp(item.match.source, flags);
      return { ...item, done: re.test(text) };
    }
    if (typeof item.match === 'string' && item.match) {
      try {
        const re = new RegExp(item.match, 'i');
        return { ...item, done: re.test(text) };
      } catch {
        return { ...item, done: lower.includes(item.match.toLowerCase()) };
      }
    }
    if (item.keywords && item.keywords.length > 0) {
      const done = item.keywords.some((kw) =>
        lower.includes(kw.toLowerCase()),
      );
      return { ...item, done };
    }
    const labelTokens = item.label
      .toLowerCase()
      .split(/\s+/)
      .filter((w) => w.length >= 3);
    const done =
      lower.includes(item.label.toLowerCase()) ||
      (labelTokens.length > 0 && labelTokens.some((tok) => lower.includes(tok)));
    return { ...item, done };
  });
}

// ---------------------------------------------------------------------------
// F04 — SMS Segment & Encoding Calculator (Data-driven rules)
// ---------------------------------------------------------------------------

export const DEFAULT_GSM7_BASIC =
  "@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !\"#¤%&'()*+,-./0123456789:;<=>?¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà";

export const DEFAULT_GSM7_EXTENDED = '|^€{}[]~\\';

export const DEFAULT_SMS_RULES: Required<WarTextAreaSmsRules> = {
  gsm7Single: 160,
  gsm7Concat: 153,
  ucs2Single: 70,
  ucs2Concat: 67,
  gsm7Charset: DEFAULT_GSM7_BASIC,
  gsm7ExtendedCharset: DEFAULT_GSM7_EXTENDED,
};

export function analyzeSmsText(
  text: string,
  rules?: WarTextAreaSmsRules,
): WarTextAreaSmsAnalysis {
  const merged = {
    gsm7Single: rules?.gsm7Single ?? DEFAULT_SMS_RULES.gsm7Single,
    gsm7Concat: rules?.gsm7Concat ?? DEFAULT_SMS_RULES.gsm7Concat,
    ucs2Single: rules?.ucs2Single ?? DEFAULT_SMS_RULES.ucs2Single,
    ucs2Concat: rules?.ucs2Concat ?? DEFAULT_SMS_RULES.ucs2Concat,
    gsm7Charset: rules?.gsm7Charset ?? DEFAULT_SMS_RULES.gsm7Charset,
    gsm7ExtendedCharset:
      rules?.gsm7ExtendedCharset ?? DEFAULT_SMS_RULES.gsm7ExtendedCharset,
  };

  let isGsm7 = true;
  let gsm7Units = 0;

  for (const char of text) {
    if (merged.gsm7Charset.includes(char)) {
      gsm7Units += 1;
    } else if (merged.gsm7ExtendedCharset.includes(char)) {
      gsm7Units += 2;
    } else {
      isGsm7 = false;
      break;
    }
  }

  const encoding: 'gsm7' | 'ucs2' = isGsm7 ? 'gsm7' : 'ucs2';
  const units = isGsm7 ? gsm7Units : text.length;
  const singleLimit = isGsm7 ? merged.gsm7Single : merged.ucs2Single;
  const concatLimit = isGsm7 ? merged.gsm7Concat : merged.ucs2Concat;

  let segments = 0;
  let remaining = singleLimit;
  let perSegmentLimit = singleLimit;

  if (units > 0 && units <= singleLimit) {
    segments = 1;
    remaining = singleLimit - units;
    perSegmentLimit = singleLimit;
  } else if (units > singleLimit) {
    segments = Math.ceil(units / concatLimit);
    remaining = segments * concatLimit - units;
    perSegmentLimit = concatLimit;
  }

  return {
    encoding,
    units,
    segments,
    remaining,
    perSegmentLimit,
    singleLimit,
    encodingSwitched: !isGsm7 && text.length > 0,
  };
}

// ---------------------------------------------------------------------------
// F05 — Email Composer Helpers
// ---------------------------------------------------------------------------

export function formatQuotedEmailReply(quotedText: string): string {
  const trimmed = quotedText.trim();
  if (!trimmed) return '';
  return trimmed
    .replace(/\r\n?/g, '\n')
    .split('\n')
    .map((line) => (line.startsWith('>') ? line : `> ${line}`))
    .join('\n');
}

export function formatEmailSignatureBlock(signature: string): string {
  const trimmed = signature.trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('--')) return trimmed;
  return `-- \n${trimmed}`;
}

export function extractEmailBodyWithoutSignature(
  text: string,
  signature?: string,
): string {
  let body = text;
  if (signature) {
    const block = formatEmailSignatureBlock(signature);
    if (block && body.includes(block)) {
      body = body.replace(block, '');
    } else if (body.includes(signature.trim())) {
      body = body.replace(signature.trim(), '');
    }
  }
  return body.trim();
}

// ---------------------------------------------------------------------------
// F07 — Notes Auto-Title & Summary Derivation
// ---------------------------------------------------------------------------

function stripInlineMarkdownForNote(line: string): string {
  return line
    .replace(/^#{1,6}\s+/, '')
    .replace(/^>\s+/, '')
    .replace(/^[-*+]\s+/, '')
    .replace(/^\d+\.\s+/, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '$1')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/\*([^*]+)\*/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

function truncateText(text: string, maxLen: number): string {
  if (maxLen <= 0 || text.length <= maxLen) return text;
  if (maxLen === 1) return '…';
  return `${text.slice(0, maxLen - 1).trimEnd()}…`;
}

export function deriveNoteParts(
  text: string,
  rules?: WarTextAreaNoteRules | ((text: string) => { title: string; summary: string }),
  fallbackTitle = 'Untitled note',
): WarTextAreaNoteParts {
  if (typeof rules === 'function') {
    const custom = rules(text);
    return {
      title: custom.title || fallbackTitle,
      summary: custom.summary || '',
      body: text,
    };
  }

  const maxTitleLength = rules?.maxTitleLength ?? 80;
  const maxSummaryLength = rules?.maxSummaryLength ?? 160;
  const stripMarkdown = rules?.stripMarkdown ?? true;
  const effectiveFallback = rules?.fallbackTitle ?? fallbackTitle;

  const rawLines = text.replace(/\r\n?/g, '\n').split('\n');
  const firstIdx = rawLines.findIndex((line) => line.trim().length > 0);
  if (firstIdx === -1) {
    return {
      title: effectiveFallback,
      summary: '',
      body: text,
    };
  }

  const rawTitle = rawLines[firstIdx]!.trim();
  const cleanTitle = stripMarkdown
    ? stripInlineMarkdownForNote(rawTitle)
    : rawTitle;
  const title = truncateText(cleanTitle || effectiveFallback, maxTitleLength);

  const restLines = rawLines
    .slice(firstIdx + 1)
    .map((line) =>
      stripMarkdown ? stripInlineMarkdownForNote(line.trim()) : line.trim(),
    )
    .filter(Boolean);

  const summary = truncateText(restLines.join(' '), maxSummaryLength);

  return {
    title,
    summary,
    body: text,
  };
}

// ---------------------------------------------------------------------------
// F08 — Multi-language Normalization & RTL Detection
// ---------------------------------------------------------------------------

const RTL_LANGUAGE_PREFIXES = new Set(['ar', 'he', 'fa', 'ur', 'dv', 'ps', 'yi']);

export function isRtlLanguageCode(code: string): boolean {
  const base = code.trim().toLowerCase().split(/[-_]/)[0] ?? '';
  return RTL_LANGUAGE_PREFIXES.has(base);
}

export function normalizeLanguageItems(
  languages:
    | readonly (string | WarTextAreaLanguageItem)[]
    | undefined,
): readonly WarTextAreaLanguageItem[] {
  if (!languages || languages.length === 0) return [];
  const seen = new Set<string>();
  const result: WarTextAreaLanguageItem[] = [];
  for (const entry of languages) {
    if (typeof entry === 'string') {
      const code = entry.trim();
      if (!code || seen.has(code)) continue;
      seen.add(code);
      result.push({
        code,
        label: code.toUpperCase(),
        dir: isRtlLanguageCode(code) ? 'rtl' : 'ltr',
      });
    } else if (entry && typeof entry.code === 'string') {
      const code = entry.code.trim();
      if (!code || seen.has(code)) continue;
      seen.add(code);
      result.push({
        code,
        label: entry.label || code.toUpperCase(),
        dir: entry.dir ?? (isRtlLanguageCode(code) ? 'rtl' : 'ltr'),
        required: entry.required,
      });
    }
  }
  return result;
}

// ---------------------------------------------------------------------------
// F10 — Bio Link & Mention Tokenizer
// ---------------------------------------------------------------------------

export function parseBioSegments(text: string): readonly WarTextAreaBioSegment[] {
  if (!text) return [];
  const segments: WarTextAreaBioSegment[] = [];
  const tokenRegex =
    /(https?:\/\/[^\s<>()]+|www\.[^\s<>()]+|@[a-zA-Z0-9_.-]+|#[a-zA-Z0-9_-]+)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'text',
        text: text.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('http://') || token.startsWith('https://')) {
      segments.push({ kind: 'link', text: token, href: token });
    } else if (token.startsWith('www.')) {
      segments.push({
        kind: 'link',
        text: token,
        href: `https://${token}`,
      });
    } else if (token.startsWith('@')) {
      segments.push({ kind: 'mention', text: token });
    } else if (token.startsWith('#')) {
      segments.push({ kind: 'hashtag', text: token });
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ kind: 'text', text: text.slice(lastIndex) });
  }
  return segments;
}

// ---------------------------------------------------------------------------
// F12 — Testing & Debugging Helpers
// ---------------------------------------------------------------------------

export interface WarTextAreaSimulateOptions {
  append?: boolean;
  caret?: number;
}

export interface WarTextAreaTestableElement extends HTMLElement {
  value: string;
  updateComplete: Promise<boolean>;
  getState?: () => WarTextAreaDebugState;
}

/** Simulates user typing into a `<war-text-area>` element in tests. */
export async function simulateTextAreaType(
  el: WarTextAreaTestableElement,
  text: string,
  options: WarTextAreaSimulateOptions = {},
): Promise<WarTextAreaDebugState> {
  await el.updateComplete;
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) {
    throw new Error('simulateTextAreaType: inner textarea not found');
  }
  ta.focus();
  ta.dispatchEvent(new FocusEvent('focus', { bubbles: true, composed: true }));

  const nextValue = options.append ? `${ta.value}${text}` : text;
  const caret = options.caret ?? nextValue.length;
  ta.value = nextValue;
  ta.setSelectionRange(caret, caret);
  ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await el.updateComplete;

  return getTextAreaDebugState(el);
}

/** Simulates a paste action into a `<war-text-area>` element in tests. */
export async function simulateTextAreaPaste(
  el: WarTextAreaTestableElement,
  pastedText: string,
): Promise<WarTextAreaDebugState> {
  await el.updateComplete;
  const ta = el.shadowRoot?.querySelector('textarea');
  if (!ta) {
    throw new Error('simulateTextAreaPaste: inner textarea not found');
  }
  ta.focus();
  const start = ta.selectionStart ?? ta.value.length;
  const end = ta.selectionEnd ?? start;

  const pasteEvent = new Event('paste', {
    bubbles: true,
    composed: true,
    cancelable: true,
  }) as Event & {
    clipboardData?: { getData: (type: string) => string };
  };
  Object.defineProperty(pasteEvent, 'clipboardData', {
    value: {
      getData: (type: string) => (type === 'text/plain' ? pastedText : ''),
    },
  });
  ta.dispatchEvent(pasteEvent);

  if (!pasteEvent.defaultPrevented) {
    const nextValue = ta.value.slice(0, start) + pastedText + ta.value.slice(end);
    const caret = start + pastedText.length;
    ta.value = nextValue;
    ta.setSelectionRange(caret, caret);
    ta.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  }

  await el.updateComplete;
  return getTextAreaDebugState(el);
}

/** Reads the structured debug/test state snapshot from a `<war-text-area>`. */
export function getTextAreaDebugState(
  el: WarTextAreaTestableElement,
): WarTextAreaDebugState {
  if (typeof el.getState === 'function') {
    return el.getState();
  }
  const ta = el.shadowRoot?.querySelector('textarea');
  const value = el.value ?? ta?.value ?? '';
  const selectionStart = ta?.selectionStart ?? 0;
  const selectionEnd = ta?.selectionEnd ?? 0;
  return {
    value,
    defaultValue: '',
    selectionStart,
    selectionEnd,
    selectedText: value.slice(selectionStart, selectionEnd),
    charCount: countText(value, 'grapheme', 'en'),
    wordCount: countWords(value, 'en'),
    lineCount: countLines(value),
    focused: Boolean(el.shadowRoot?.activeElement === ta),
    disabled: Boolean(ta?.disabled),
    readOnly: Boolean(ta?.readOnly),
    valid: true,
    validating: false,
    dirty: false,
    pristine: true,
    touched: false,
    errors: [],
    warnings: [],
    pattern: '',
  };
}

/** Asserts that `<war-text-area>` state matches all expected fields. */
export function assertTextAreaState(
  el: WarTextAreaTestableElement,
  expected: Partial<WarTextAreaDebugState>,
): WarTextAreaDebugState {
  const actual = getTextAreaDebugState(el);
  for (const [key, expVal] of Object.entries(expected)) {
    const actualVal = actual[key as keyof WarTextAreaDebugState];
    const equal =
      Array.isArray(expVal) || (typeof expVal === 'object' && expVal !== null)
        ? JSON.stringify(actualVal) === JSON.stringify(expVal)
        : actualVal === expVal;
    if (!equal) {
      throw new Error(
        `assertTextAreaState mismatch for "${key}": expected ${JSON.stringify(expVal)}, got ${JSON.stringify(actualVal)}`,
      );
    }
  }
  return actual;
}
