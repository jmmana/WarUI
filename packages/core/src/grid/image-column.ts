import { inspectGridUrl } from './link-column.js';
import { renderGridCellText } from './renderer.js';

export type GridImageReferrerPolicy =
  | 'no-referrer'
  | 'no-referrer-when-downgrade'
  | 'origin'
  | 'origin-when-cross-origin'
  | 'same-origin'
  | 'strict-origin'
  | 'strict-origin-when-cross-origin';

export interface GridImagePolicy {
  /** Hosts allowed for remote images; `*.example.org` matches subdomains. Absent means any host. */
  readonly allowedHosts?: readonly string[];
  /** Raster `data:image/(png|jpeg|gif|webp|avif)` only. SVG data URIs are never allowed. Default false. */
  readonly allowDataUris?: boolean;
  /** Remote images do not load until `hasConsent()` returns true. Default false. */
  readonly blockRemoteUntilConsent?: boolean;
  /** Default 'no-referrer'. */
  readonly referrerPolicy?: GridImageReferrerPolicy;
  /** Longest accepted data URI in characters. Default 262144. */
  readonly maxDataUriLength?: number;
}

export type GridImageBlockReason =
  | 'invalid'
  | 'protocol'
  | 'host'
  | 'credentials'
  | 'data-uri-disabled'
  | 'data-uri-type'
  | 'data-uri-size'
  | 'consent';

export type GridImageDecision =
  | { readonly allowed: true; readonly src: string; readonly remote: boolean }
  | { readonly allowed: false; readonly reason: GridImageBlockReason };

const rasterData =
  /^data:image\/(?:png|jpe?g|gif|webp|avif)(?:;base64)?,[A-Za-z0-9+/=%._~-]*$/iu;

/** Decides whether a source may be loaded. Never fetches anything. */
export function inspectGridImageSource(
  value: unknown,
  policy: GridImagePolicy = {},
  hasConsent = false,
): GridImageDecision {
  if (typeof value !== 'string') return { allowed: false, reason: 'invalid' };
  const raw = value.trim();
  if (!raw || /[\u0000-\u001f\u007f]/u.test(raw))
    return { allowed: false, reason: 'invalid' };
  if (/^data:/iu.test(raw)) {
    if (!policy.allowDataUris)
      return { allowed: false, reason: 'data-uri-disabled' };
    if (raw.length > (policy.maxDataUriLength ?? 262144))
      return { allowed: false, reason: 'data-uri-size' };
    return rasterData.test(raw)
      ? { allowed: true, src: raw, remote: false }
      : { allowed: false, reason: 'data-uri-type' };
  }
  const decision = inspectGridUrl(raw, 'about:blank', {
    allowedProtocols: ['https', 'http'],
    allowedHosts: policy.allowedHosts,
  });
  if (!decision.allowed)
    return {
      allowed: false,
      reason: decision.reason === 'relative' ? 'invalid' : decision.reason,
    };
  if (policy.blockRemoteUntilConsent && !hasConsent)
    return { allowed: false, reason: 'consent' };
  return { allowed: true, src: decision.url.href, remote: true };
}

export interface GridImageColumnOptions {
  readonly imagePolicy?: GridImagePolicy;
  /** Alt text for this image. Required unless `decorative`. */
  readonly alt?: string;
  /** Decorative images get an empty alt and aria-hidden. */
  readonly decorative?: boolean;
  /** Text name kept in the cell when the image is not loaded. */
  readonly fallbackText?: string;
  readonly hasConsent?: () => boolean;
  readonly onImageBlocked?: (event: {
    readonly value: string;
    readonly reason: GridImageBlockReason;
  }) => void;
}

/**
 * Renders an image only when the policy allows it, otherwise an aria-hidden placeholder
 * plus a visually kept text name. Blocked sources never create an img element, so no request is made.
 */
export function renderGridImage(
  cell: HTMLElement,
  value: unknown,
  options: GridImageColumnOptions = {},
): HTMLImageElement | undefined {
  const document = cell.ownerDocument;
  const decision = inspectGridImageSource(
    value,
    options.imagePolicy,
    options.hasConsent?.() ?? false,
  );
  if (!decision.allowed) {
    const placeholder = document.createElement('span');
    placeholder.setAttribute('aria-hidden', 'true');
    placeholder.dataset.warGridImagePlaceholder = decision.reason;
    placeholder.textContent = '□';
    const name = document.createElement('span');
    renderGridCellText(name, options.alt || options.fallbackText || '');
    cell.replaceChildren(placeholder, name);
    options.onImageBlocked?.({ value: String(value), reason: decision.reason });
    return undefined;
  }
  const image = document.createElement('img');
  image.referrerPolicy = options.imagePolicy?.referrerPolicy ?? 'no-referrer';
  image.loading = 'lazy';
  image.decoding = 'async';
  image.alt = options.decorative ? '' : (options.alt ?? '');
  if (options.decorative) image.setAttribute('aria-hidden', 'true');
  image.src = decision.src;
  cell.replaceChildren(image);
  return image;
}
