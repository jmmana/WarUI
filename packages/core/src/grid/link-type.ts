import { resolveFieldPath } from './field-path.js';

export type LinkTypeBlockReason = 'empty' | 'too-long' | 'protocol' | 'invalid';

export type LinkTypeDecision =
  | {
      readonly allowed: true;
      readonly href: string;
      readonly relative: boolean;
    }
  | { readonly allowed: false; readonly reason: LinkTypeBlockReason };

/** Protocols allowed when `allowedProtocols` is not set. */
export const defaultLinkProtocols: readonly string[] = Object.freeze([
  'http',
  'https',
  'mailto',
  'tel',
]);

/** Longest accepted URL in characters. */
export const maxLinkUrlLength = 8192;

const decodePercent = (text: string): string =>
  text.replace(/%([0-9a-f]{2})/gi, (_m, hex: string) =>
    String.fromCharCode(parseInt(hex, 16)),
  );

/**
 * Decides whether a URL may become an href. The scheme is detected on a
 * normalized probe: percent-decoded (up to three rounds) with whitespace,
 * control and zero-width characters removed. Any scheme outside the allowlist
 * blocks the URL. URLs without a scheme are relative and allowed.
 */
export function inspectLinkUrl(
  value: unknown,
  allowedProtocols: readonly string[] = defaultLinkProtocols,
): LinkTypeDecision {
  if (value === undefined || value === null)
    return { allowed: false, reason: 'empty' };
  if (typeof value !== 'string') return { allowed: false, reason: 'invalid' };
  const trimmed = value.trim();
  if (!trimmed) return { allowed: false, reason: 'empty' };
  if (trimmed.length > maxLinkUrlLength)
    return { allowed: false, reason: 'too-long' };
  const allowed = new Set(
    allowedProtocols.map((p) => p.toLowerCase().replace(/:$/u, '')),
  );
  let probe = trimmed;
  for (let round = 0; round < 3; round++) {
    const next = decodePercent(probe);
    if (next === probe) break;
    probe = next;
  }
  probe = probe.replace(
    /[\u0000-\u0020\u007f-\u009f\u200b-\u200f\u2028\u2029\ufeff]/gu,
    '',
  );
  const match = /^([a-z][a-z0-9+.-]*):/iu.exec(probe);
  if (match && !allowed.has((match[1] ?? '').toLowerCase()))
    return { allowed: false, reason: 'protocol' };
  const href = trimmed.replace(/[\u0000-\u001f\u007f]/gu, '');
  if (!href) return { allowed: false, reason: 'invalid' };
  return { allowed: true, href, relative: !match };
}

export interface LinkTypeClick<TRow extends object> {
  readonly href: string;
  readonly row: TRow;
  readonly text: string;
  /** True when the router adapter handled the click and the default was prevented. */
  readonly routed: boolean;
  readonly event: MouseEvent;
}

export interface LinkRouterAdapter<TRow extends object> {
  /** Client-side navigation. Called for plain left clicks only. */
  navigate(href: string, row: TRow): void;
}

export interface LinkColumnOptions<TRow extends object> {
  readonly type?: 'link';
  /** Builds the URL from a row. Takes precedence over `hrefField`. */
  readonly href?: (row: TRow) => string | null | undefined;
  /** Field (or dot path) holding the URL. */
  readonly hrefField?: string;
  /** Literal text or a function of the row. Defaults to the URL. */
  readonly linkText?: string | ((row: TRow) => string);
  /** Defaults to '_self'. '_blank' always adds rel="noopener noreferrer". */
  readonly target?: '_self' | '_blank';
  /** Defaults to http, https, mailto and tel. */
  readonly allowedProtocols?: readonly string[];
  readonly onLinkClick?: (click: LinkTypeClick<TRow>) => void;
  readonly routerAdapter?: LinkRouterAdapter<TRow>;
  /** Show a text indicator next to blocked URLs. Defaults to true. */
  readonly showBlockedIndicator?: boolean;
  readonly onBlocked?: (event: {
    readonly value: unknown;
    readonly reason: LinkTypeBlockReason;
  }) => void;
}

export interface LinkColumn<TRow extends object> {
  readonly type: 'link';
  /** Resolves the URL of a row and checks it. */
  resolve(row: TRow): LinkTypeDecision;
  /** Writes an anchor, or plain text for a blocked URL, into the cell. */
  renderCell(cell: HTMLElement, row: TRow): HTMLAnchorElement | undefined;
  /** Enter on a focused link cell activates its link. Returns true when handled. */
  handleCellKeydown(event: KeyboardEvent, cell: HTMLElement): boolean;
}

/** Link column type. Everything is written with textContent and DOM APIs. */
export function createLinkColumn<TRow extends object>(
  options: LinkColumnOptions<TRow> = {},
): LinkColumn<TRow> {
  const protocols = options.allowedProtocols ?? defaultLinkProtocols;
  const rawOf = (row: TRow): unknown =>
    options.href
      ? options.href(row)
      : options.hrefField
        ? resolveFieldPath(row, options.hrefField)
        : undefined;
  const resolve = (row: TRow) => inspectLinkUrl(rawOf(row), protocols);
  return {
    type: 'link',
    resolve,
    renderCell(cell, row) {
      const doc = cell.ownerDocument;
      const raw = rawOf(row);
      const text =
        typeof options.linkText === 'function'
          ? options.linkText(row)
          : (options.linkText ?? (typeof raw === 'string' ? raw.trim() : ''));
      const decision = inspectLinkUrl(raw, protocols);
      cell.replaceChildren();
      if (!decision.allowed) {
        const span = doc.createElement('span');
        span.setAttribute('data-wlink', '');
        span.setAttribute('data-blocked', decision.reason);
        span.textContent = text;
        if (
          decision.reason !== 'empty' &&
          options.showBlockedIndicator !== false
        ) {
          const mark = doc.createElement('span');
          mark.textContent = ' (blocked link)';
          span.append(mark);
        }
        cell.append(span);
        if (decision.reason !== 'empty')
          options.onBlocked?.({ value: raw, reason: decision.reason });
        return undefined;
      }
      const anchor = doc.createElement('a');
      anchor.setAttribute('data-wlink', '');
      anchor.setAttribute('href', decision.href);
      anchor.textContent = text || decision.href;
      if (options.target === '_blank') {
        anchor.setAttribute('target', '_blank');
        anchor.setAttribute('rel', 'noopener noreferrer');
        const hidden = doc.createElement('span');
        hidden.textContent = ' (opens in new tab)';
        hidden.style.cssText =
          'position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
        anchor.append(hidden);
      }
      anchor.addEventListener('click', (event) => {
        const modified =
          event.ctrlKey ||
          event.metaKey ||
          event.shiftKey ||
          event.altKey ||
          event.button !== 0;
        const router = options.routerAdapter;
        const routed = router !== undefined && !modified;
        if (routed) {
          event.preventDefault();
          router.navigate(decision.href, row);
        }
        options.onLinkClick?.({
          href: decision.href,
          row,
          text: anchor.textContent ?? '',
          routed,
          event,
        });
      });
      cell.append(anchor);
      return anchor;
    },
    handleCellKeydown(event, cell) {
      if (event.key !== 'Enter') return false;
      if ((event.target as Element | null)?.closest?.('a')) return false;
      const anchor = cell.querySelector<HTMLAnchorElement>('a[data-wlink]');
      if (!anchor) return false;
      event.preventDefault();
      anchor.click();
      return true;
    },
  };
}
