import { Messages } from '@warlockcode/warui-core/i18n/catalog';
import { WAR_TONES, type WarSize } from '../../base/variants.js';
import type { WarCopyFailureReason, Finished } from './copy-button-types.js';

export const copyButtonMessages = new Messages();

export const FORMATS = ['text', 'html', 'tsv', 'csv', 'image'] as const;

export const COPY_SIZES = [
  'xs',
  'sm',
  'md',
  'lg',
  'xl',
] as const satisfies readonly WarSize[];
export const DEFAULT_MAX_BYTES = 20 * 1024 * 1024;
export const VARIANTS = ['filled', 'outlined', 'ghost'] as const;
export const ANIMATIONS = ['none', 'pulse', 'draw'] as const;
/** Properties that define what is copied: changing one re-arms the feedback. */
export const SOURCE_PROPERTIES = [
  'value',
  'for',
  'from',
  'html',
  'image',
  'url',
  'currentUrl',
  'values',
  'rows',
  'format',
] as const;

export class CopyFailure extends Error {
  constructor(
    readonly reason: WarCopyFailureReason,
    readonly cause?: unknown,
  ) {
    super(reason);
  }
}

/** Checks whether thenable. */
export const isThenable = (value: unknown): value is PromiseLike<unknown> =>
  typeof (value as PromiseLike<unknown> | null)?.then === 'function';

// ---- HTML allow-list sanitiser ------------------------------------------

export const ALLOWED_TAGS = new Set(
  (
    'p br b i u em strong s code pre blockquote ul ol li dl dt dd h1 h2 h3 h4 h5 h6 ' +
    'table thead tbody tfoot tr th td caption colgroup col a img span div sub sup hr'
  ).split(' '),
);

export const PLAIN_ATTRIBUTES = new Set(['title', 'lang']);

export const LINK_SCHEMES = new Set(['http', 'https', 'mailto', 'tel']);

/** Gets scheme of. */
export function getSchemeOf(value: string): string | undefined {
  const compact = value.replace(/[\u0000- ]/g, '');
  return /^([a-z][a-z0-9+.-]*):/i.exec(compact)?.[1]?.toLowerCase();
}

/** Gets safe attribute. */
export function getSafeAttribute(tag: string, name: string, value: string): boolean {
  if (PLAIN_ATTRIBUTES.has(name)) return true;
  if (name === 'dir') return ['ltr', 'rtl', 'auto'].includes(value);
  if (name === 'colspan' || name === 'rowspan') return /^\d{1,4}$/.test(value);
  if (tag === 'a' && name === 'href') {
    const scheme = getSchemeOf(value);
    return scheme === undefined || LINK_SCHEMES.has(scheme);
  }
  if (tag === 'img' && name === 'alt') return true;
  return false;
}

/**
 * Allow-list sanitiser for clipboard HTML. The input is parsed into an inert
 * document (never attached to the page, so nothing runs or loads) and copied
 * node by node into a fresh tree: only allowed elements and attributes survive,
 * every other element is dropped together with its content, comments are
 * removed and `style`/event attributes never copy over. Images keep `src` only
 * for http(s) (same-origin unless `remoteImages`) and raster `data:` URLs.
 */
export function resolveSanitizedHtml(
  win: Window & typeof globalThis,
  source: string,
  options: { remoteImages: boolean; base: string },
): Finished {
  const doc = new win.DOMParser().parseFromString(source, 'text/html');
  const out = doc.createElement('body');
  const image = (node: Element, target: Node): void => {
    const alt = node.getAttribute('alt') ?? '';
    const src = (node.getAttribute('src') ?? '').trim();
    let isKeep = false;
    if (/^data:image\/(png|gif|jpe?g|webp)[;,]/i.test(src.replace(/\s/g, ''))) {
      isKeep = true;
    } else if (src && ['http', 'https', undefined].includes(getSchemeOf(src))) {
      try {
        const url = new URL(src, options.base);
        isKeep =
          options.remoteImages || url.origin === new URL(options.base).origin;
      } catch {
        isKeep = false;
      }
    }
    if (!isKeep) {
      if (alt) target.appendChild(doc.createTextNode(alt));
      return;
    }
    const copy = doc.createElement('img');
    copy.setAttribute('src', src);
    if (alt) copy.setAttribute('alt', alt);
    target.appendChild(copy);
  };
  return computeWalk(doc, image, out);
}

/** Computes walk for sanitizeHtml. */
function computeWalk(doc: Document, image: (node: Element, target: Node) => void, out: HTMLBodyElement) {
  const walk = (from: Node, to: Node): void => {
    for (const node of [...from.childNodes]) {
      if (node.nodeType === 3) {
        to.appendChild(doc.createTextNode(node.textContent ?? ''));
      } else if (node.nodeType === 1) {
        const element = node as Element;
        const tag = element.localName.toLowerCase();
        if (!ALLOWED_TAGS.has(tag)) continue; // dropped with its content
        if (tag === 'img') {
          image(element, to);
          continue;
        }
        const copy = doc.createElement(tag);
        for (const attribute of [...element.attributes]) {
          const name = attribute.name.toLowerCase();
          if (getSafeAttribute(tag, name, attribute.value))
            copy.setAttribute(name, attribute.value);
        }
        walk(element, copy);
        to.appendChild(copy);
      } // comments, processing instructions: dropped
    }
  };
  walk(doc.body, out);
  return { html: out.innerHTML, text: out.textContent ?? '' };
}

// ---- table / csv helpers -------------------------------------------------

/** Gets to text. */
export function getToText(value: unknown): string {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  if (typeof value === 'function' || typeof value === 'symbol') return '';
  return (value as number | boolean | bigint | string).toString();
}

/** Spreadsheet formula guard: neutralise cells that would run as formulas. */
export function getGuardFormula(text: string): string {
  return /^\s*[=+\-@＝＋－＠]/.test(text) || /^[\t\r]/.test(text)
    ? `'${text}`
    : text;
}

/** Gets cell. */
export function getCell(
  value: unknown,
  delimiter: string,
  tsv: boolean,
  guard: boolean,
): string {
  let text = getToText(value);
  if (guard) text = getGuardFormula(text);
  if (tsv) return text.replace(/[\t\r\n]/g, ' ');
  return text.includes(delimiter) || /["\r\n]/.test(text)
    ? `"${text.replaceAll('"', '""')}"`
    : text;
}

/** Gets serialize rows. */
export function getSerializeRows(
  rows: readonly unknown[][],
  delimiter: string,
  tsv: boolean,
  guard: boolean,
): string {
  return rows
    .map((row) => (Array.isArray(row) ? row : [row]))
    .map((row) =>
      row.map((value) => getCell(value, delimiter, tsv, guard)).join(delimiter),
    )
    .join('\n');
}

/** Gets table rows. */
export function getTableRows(element: Element): string[][] {
  return element.matches('table')
    ? [...element.querySelectorAll('tr')].map((row) =>
        [...row.querySelectorAll('th,td')].map(
          (c) => c.textContent?.trim() ?? '',
        ),
      )
    : [
        ...element.querySelectorAll(':scope > li, :scope > dt, :scope > dd'),
      ].map((item) => [item.textContent?.trim() ?? '']);
}

/** Checks whether password field. */
export function isPasswordField(element: Element): boolean {
  const type = (element as { type?: unknown }).type;
  return (
    (typeof type === 'string' && type.toLowerCase() === 'password') ||
    (element.getAttribute('type') ?? '').toLowerCase() === 'password' ||
    (element.getAttribute('autocomplete') ?? '')
      .toLowerCase()
      .includes('password')
  );
}

/** Gets password fields. */
export const getPasswordFields = (root: Element): Element[] =>
  [...root.querySelectorAll('input,[autocomplete]')].filter(isPasswordField);

/** Ghost variant: transparent fill and border, text in the tone colour. */
export function getGhostRules(): string {
  const rule = (selector: string, tone: string): string =>
    `${selector} { --war-copy-button-fill: transparent; --war-copy-button-text: var(--war-color-${tone}); --war-copy-button-stroke: transparent; }`;
  return [
    rule(":host([variant='ghost'])", 'primary'),
    ...WAR_TONES.map((tone) =>
      rule(`:host([variant='ghost'][tone='${tone}'])`, tone),
    ),
  ].join('\n');
}
