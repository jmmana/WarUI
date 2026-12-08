/**
 * GRID-A07-F10, F11, F12, F23, F27: image, rating and progress cells,
 * per-value renderer selection and opt-in sanitized HTML. Every renderer
 * writes into a host element and uses DOM APIs only.
 */
import { inspectGridUrl, type GridUrlPolicy } from './link-column.js';

export interface ImageCellOptions {
  readonly alt: string;
  /** Allows an empty alt for purely decorative pictures. */
  readonly decorative?: boolean;
  readonly size?: number;
  readonly objectFit?: 'cover' | 'contain';
  readonly shape?: 'square' | 'rounded' | 'circle';
  readonly loading?: 'lazy' | 'eager';
  readonly fallbackSrc?: string;
  readonly urlPolicy?: GridUrlPolicy;
}

const safeSrc = (
  doc: Document,
  src: string,
  policy: GridUrlPolicy | undefined,
): string | undefined => {
  const decision = inspectGridUrl(src, doc.baseURI, {
    allowRelative: true,
    ...policy,
  });
  return decision.allowed ? decision.url.href : undefined;
};

export function renderImageCell(
  host: HTMLElement,
  src: string,
  options: ImageCellOptions,
): HTMLImageElement {
  if (!options.alt && !options.decorative)
    throw new TypeError('Image cells need alt text, or decorative: true.');
  const doc = host.ownerDocument;
  const size = options.size ?? 40;
  const image = doc.createElement('img');
  image.alt = options.decorative ? '' : options.alt;
  // Reserved before load, so the row never shifts.
  image.width = size;
  image.height = size;
  image.style.width = `${size}px`;
  image.style.height = `${size}px`;
  image.style.objectFit = options.objectFit ?? 'cover';
  image.style.borderRadius =
    options.shape === 'circle'
      ? '50%'
      : options.shape === 'rounded'
        ? '6px'
        : '0';
  image.style.verticalAlign = 'middle';
  image.setAttribute('loading', options.loading ?? 'lazy');
  const fallback = options.fallbackSrc
    ? safeSrc(doc, options.fallbackSrc, options.urlPolicy)
    : undefined;
  let swapped = false;
  const swap = () => {
    if (swapped || !fallback) return;
    swapped = true;
    image.dataset.fallback = 'true';
    image.src = fallback;
  };
  image.addEventListener('error', swap);
  const allowed = safeSrc(doc, src, options.urlPolicy);
  if (allowed) image.src = allowed;
  else swap();
  host.replaceChildren(image);
  return image;
}

export interface RatingCellOptions {
  readonly max?: number;
  /** Step of a committed value, such as 1 or 0.5. */
  readonly precision?: number;
  readonly icon?: string;
  readonly label?: string;
  /** Makes the rating editable; called only on click or Enter. */
  readonly onCommit?: (value: number) => void;
  readonly onWarning?: (message: string) => void;
}

export function renderRatingCell(
  host: HTMLElement,
  value: number,
  options: RatingCellOptions = {},
): HTMLElement {
  const doc = host.ownerDocument;
  const max = options.max ?? 5;
  const step = options.precision ?? 1;
  const icon = options.icon ?? '★';
  const clamp = (n: number) => Math.min(max, Math.max(0, n || 0));
  const snap = (n: number) => clamp(Math.round(n / step) * step);
  if (value < 0 || value > max)
    options.onWarning?.(`Rating ${value} is outside 0 to ${max}.`);
  let committed = clamp(value);

  const root = doc.createElement('span');
  root.style.position = 'relative';
  root.style.display = 'inline-block';
  root.style.whiteSpace = 'nowrap';
  root.style.letterSpacing = '2px';
  const empty = doc.createElement('span');
  empty.textContent = icon.repeat(max);
  empty.style.color = 'var(--war-color-border)';
  const full = doc.createElement('span');
  full.textContent = icon.repeat(max);
  full.style.position = 'absolute';
  full.style.insetInlineStart = '0';
  full.style.top = '0';
  full.style.overflow = 'hidden';
  full.style.color = 'var(--war-color-warning)';
  empty.setAttribute('aria-hidden', 'true');
  full.setAttribute('aria-hidden', 'true');
  root.append(empty, full);

  const paint = (n: number) => {
    full.style.width = `${(n / max) * 100}%`;
    root.dataset.shown = String(n);
  };
  const name = options.label ?? 'Rating';
  const describe = () => {
    if (!options.onCommit) {
      root.setAttribute('aria-label', `${name}: ${committed} of ${max}`);
      return;
    }
    root.setAttribute('aria-valuenow', String(committed));
    root.setAttribute('aria-valuetext', `${committed} of ${max}`);
  };

  if (options.onCommit) {
    const commit = (n: number) => {
      committed = snap(n);
      paint(committed);
      describe();
      options.onCommit?.(committed);
    };
    root.setAttribute('role', 'slider');
    root.setAttribute('aria-label', name);
    root.setAttribute('aria-valuemin', '0');
    root.setAttribute('aria-valuemax', String(max));
    root.tabIndex = 0;
    root.style.cursor = 'pointer';
    let pending = committed;
    const at = (event: MouseEvent) => {
      const box = root.getBoundingClientRect();
      if (!box.width) return pending;
      let ratio = (event.clientX - box.left) / box.width;
      if (getComputedStyle(root).direction === 'rtl') ratio = 1 - ratio;
      return clamp(Math.ceil((ratio * max) / step) * step);
    };
    root.addEventListener('mousemove', (event) => paint(at(event)));
    root.addEventListener('mouseleave', () => paint(committed));
    root.addEventListener('mousedown', (event) => event.stopPropagation());
    root.addEventListener('click', (event) => {
      event.stopPropagation();
      commit(at(event));
    });
    root.addEventListener('dblclick', (event) => event.stopPropagation());
    root.addEventListener('keydown', (event) => {
      const delta =
        event.key === 'ArrowRight' || event.key === 'ArrowUp'
          ? step
          : event.key === 'ArrowLeft' || event.key === 'ArrowDown'
            ? -step
            : undefined;
      if (delta !== undefined) pending = clamp(pending + delta);
      else if (event.key === 'Home') pending = 0;
      else if (event.key === 'End') pending = max;
      else if (event.key === 'Enter') commit(pending);
      else if (event.key === 'Escape') paint((pending = committed));
      else return;
      event.preventDefault();
      event.stopPropagation();
      if (event.key !== 'Enter' && event.key !== 'Escape') paint(pending);
    });
    root.addEventListener('blur', () => paint((pending = committed)));
  } else root.setAttribute('role', 'img');

  paint(committed);
  describe();
  host.replaceChildren(root);
  return root;
}

export interface ProgressThreshold {
  /** Applies from this value upward. */
  readonly from: number;
  readonly tone: 'danger' | 'warning' | 'success' | 'primary';
}

export interface ProgressCellOptions {
  readonly min?: number;
  readonly max?: number;
  readonly thresholds?: readonly ProgressThreshold[];
  readonly showLabel?: boolean;
  readonly labelFormat?: (value: number, percent: number) => string;
  readonly label?: string;
}

export const defaultProgressThresholds: readonly ProgressThreshold[] =
  Object.freeze([
    { from: -Infinity, tone: 'danger' },
    { from: 34, tone: 'warning' },
    { from: 67, tone: 'success' },
  ]);

export function renderProgressCell(
  host: HTMLElement,
  value: number | null | undefined,
  options: ProgressCellOptions = {},
): HTMLElement {
  const doc = host.ownerDocument;
  const min = options.min ?? 0;
  const max = options.max ?? 100;
  // The host fills the cell, whatever the cell's own alignment is.
  host.style.flex = '1';
  const root = doc.createElement('span');
  root.setAttribute('role', 'progressbar');
  root.setAttribute('aria-label', options.label ?? 'Progress');
  root.setAttribute('aria-valuemin', String(min));
  root.setAttribute('aria-valuemax', String(max));
  root.style.display = 'flex';
  root.style.alignItems = 'center';
  root.style.gap = '6px';
  root.style.width = '100%';
  const track = doc.createElement('span');
  track.style.flex = '1';
  track.style.height = '8px';
  track.style.borderRadius = '4px';
  track.style.overflow = 'hidden';
  track.style.background = 'var(--war-color-surface-variant, transparent)';
  track.style.boxShadow = 'inset 0 0 0 1px var(--war-color-border)';
  const bar = doc.createElement('span');
  bar.style.display = 'block';
  bar.style.height = '100%';
  const still = doc.defaultView?.matchMedia?.(
    '(prefers-reduced-motion: reduce)',
  ).matches;
  bar.style.transition = still ? 'none' : 'width 200ms ease';
  track.append(bar);
  root.append(track);
  if (value === null || value === undefined || !Number.isFinite(value)) {
    root.dataset.indeterminate = 'true';
    root.setAttribute('aria-valuetext', 'Unknown');
    bar.style.width = '100%';
    bar.style.opacity = '0.45';
    bar.style.background =
      'repeating-linear-gradient(45deg, var(--war-color-border) 0 6px, transparent 6px 12px)';
  } else {
    const percent =
      max === min
        ? 0
        : Math.min(1, Math.max(0, (value - min) / (max - min))) * 100;
    const tone =
      [...(options.thresholds ?? defaultProgressThresholds)]
        .sort((a, b) => a.from - b.from)
        .filter((item) => value >= item.from)
        .pop()?.tone ?? 'primary';
    bar.style.width = `${percent}%`;
    bar.style.background = `var(--war-color-${tone})`;
    root.dataset.tone = tone;
    root.setAttribute('aria-valuenow', String(value));
    if (options.showLabel !== false) {
      const label = doc.createElement('span');
      label.textContent =
        options.labelFormat?.(value, percent) ?? `${Math.round(percent)}%`;
      root.setAttribute('aria-valuetext', label.textContent);
      root.append(label);
    }
  }
  host.replaceChildren(root);
  return root;
}

export interface SelectableRendererProps<TRow> {
  readonly value: unknown;
  readonly row: TRow;
  readonly columnId: string;
  readonly params?: unknown;
}

export type SelectableRenderer<TRow> = (
  host: HTMLElement,
  props: SelectableRendererProps<TRow>,
) => (() => void) | void;

export interface RendererSelection<TRow> {
  readonly renderer: SelectableRenderer<TRow>;
  readonly params?: unknown;
}

/**
 * Picks a renderer per cell and tears the previous one down before a swap.
 * Returns false when nothing applies, so the column's own text is shown.
 */
export function createRendererSelector<TRow>(
  selector: (
    props: SelectableRendererProps<TRow>,
  ) => RendererSelection<TRow> | undefined,
  fallback?: SelectableRenderer<TRow>,
) {
  const cleanups = new Map<HTMLElement, () => void>();
  const release = (host: HTMLElement) => {
    cleanups.get(host)?.();
    cleanups.delete(host);
  };
  return {
    render(host: HTMLElement, props: SelectableRendererProps<TRow>): boolean {
      release(host);
      for (const [other] of cleanups) if (!other.isConnected) release(other);
      host.replaceChildren();
      const selected = selector(props);
      const renderer = selected?.renderer ?? fallback;
      if (!renderer) return false;
      const cleanup = renderer(host, { ...props, params: selected?.params });
      if (cleanup) cleanups.set(host, cleanup);
      return true;
    },
    dispose() {
      for (const [host] of cleanups) release(host);
    },
    get active() {
      return cleanups.size;
    },
  };
}

export interface HtmlCellOptions {
  /** App-provided sanitizer; WarGrid bundles none. */
  readonly sanitizer?: (html: string) => string | { toString(): string };
  readonly urlPolicy?: GridUrlPolicy;
  readonly onSanitize?: (before: string, after: string) => void;
  readonly onWarning?: (message: string) => void;
}

/** Renders HTML only through a sanitizer; otherwise writes escaped text. */
export function createHtmlCells(options: HtmlCellOptions = {}) {
  let warned = false;
  const warn = (message: string) => {
    if (warned) return;
    warned = true;
    (options.onWarning ?? ((text) => console.warn(text)))(message);
  };
  return (host: HTMLElement, value: unknown): boolean => {
    const doc = host.ownerDocument;
    const trustedTypes = (
      doc.defaultView as unknown as {
        trustedTypes?: { isHTML(value: unknown): boolean };
      }
    )?.trustedTypes;
    const alreadyTrusted = trustedTypes?.isHTML(value) === true;
    const raw =
      value === null || value === undefined
        ? ''
        : 'string' === typeof value
          ? value
          : JSON.stringify(value);
    if (!alreadyTrusted && !options.sanitizer) {
      warn('html columns need a sanitizer; showing escaped text.');
      host.textContent = raw;
      return false;
    }
    const clean = alreadyTrusted ? value : options.sanitizer!(raw);
    options.onSanitize?.(raw, String(clean));
    // A template is inert: nothing loads or runs while it is checked.
    const template = doc.createElement('template');
    try {
      // A sanitizer that returns TrustedHTML keeps it typed for Trusted Types.
      (template as { innerHTML: unknown }).innerHTML = clean;
    } catch {
      warn('Trusted Types blocked the sanitizer output; showing escaped text.');
      host.textContent = raw;
      return false;
    }
    for (const element of template.content.querySelectorAll('*')) {
      for (const attribute of [
        'href',
        'src',
        'action',
        'formaction',
        'xlink:href',
      ]) {
        const url = element.getAttribute(attribute);
        if (url !== null && !safeSrc(doc, url, options.urlPolicy))
          element.removeAttribute(attribute);
      }
      if (element.tagName === 'A')
        element.setAttribute('rel', 'noopener noreferrer');
    }
    host.replaceChildren(template.content);
    return true;
  };
}
