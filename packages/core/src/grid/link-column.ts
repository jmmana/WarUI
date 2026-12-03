import {
  hardenGridLink,
  type GridExternalLinkActivation,
  type GridExternalLinkPolicy,
} from './external-links.js';
import { renderGridCellText } from './renderer.js';

export interface GridUrlPolicy {
  readonly allowedProtocols?: readonly string[];
  readonly allowRelative?: boolean;
  readonly allowedHosts?: readonly string[];
}
export type GridUrlBlockReason =
  'invalid' | 'protocol' | 'relative' | 'host' | 'credentials';
export type GridUrlDecision =
  | { readonly allowed: true; readonly url: URL }
  | { readonly allowed: false; readonly reason: GridUrlBlockReason };

const protocols = new Set(['http:', 'https:', 'mailto:', 'tel:']);

function allowedHost(
  hostname: string,
  allowedHosts: readonly string[],
): boolean {
  return allowedHosts.some((rule) => {
    const wildcard = rule.startsWith('*.');
    const name = wildcard ? rule.slice(2) : rule;
    if (!name || /[\s/:@?#]/u.test(name)) return false;
    try {
      const canonical = new URL(`https://${name}`).hostname;
      return wildcard
        ? hostname.endsWith(`.${canonical}`)
        : hostname === canonical;
    } catch {
      return false;
    }
  });
}

export function inspectGridUrl(
  value: string,
  base: string,
  policy: GridUrlPolicy = {},
): GridUrlDecision {
  if (
    !value.trim() ||
    value.length > 8192 ||
    /[\u0000-\u001f\u007f]/u.test(value)
  )
    return { allowed: false, reason: 'invalid' };
  const raw = value.trim();
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    if (!policy.allowRelative) return { allowed: false, reason: 'relative' };
    try {
      const origin = new URL(base);
      url = new URL(raw, origin);
      if (url.origin !== origin.origin)
        return { allowed: false, reason: 'relative' };
    } catch {
      return { allowed: false, reason: 'invalid' };
    }
  }
  const configured = policy.allowedProtocols?.map(
    (protocol) => `${protocol.toLowerCase().replace(/:$/u, '')}:`,
  );
  if (
    !protocols.has(url.protocol) ||
    (configured && !configured.includes(url.protocol))
  )
    return { allowed: false, reason: 'protocol' };
  if (url.username || url.password)
    return { allowed: false, reason: 'credentials' };
  if (
    policy.allowedHosts &&
    url.hostname &&
    !allowedHost(url.hostname, policy.allowedHosts)
  )
    return { allowed: false, reason: 'host' };
  return { allowed: true, url };
}

export interface GridLinkColumnOptions {
  readonly urlPolicy?: GridUrlPolicy;
  readonly linkPolicy?: GridExternalLinkPolicy;
  readonly onExternalLinkActivate?: (
    activation: GridExternalLinkActivation,
  ) => boolean | void;
  readonly onUrlBlocked?: (event: {
    readonly value: string;
    readonly reason: GridUrlBlockReason;
  }) => void;
}

export function renderGridLink(
  cell: HTMLElement,
  value: string,
  text = value,
  options: GridLinkColumnOptions = {},
): HTMLAnchorElement | undefined {
  const document = cell.ownerDocument;
  const decision = inspectGridUrl(value, document.baseURI, options.urlPolicy);
  if (!decision.allowed) {
    renderGridCellText(cell, text);
    const indicator = document.createElement('span');
    indicator.textContent = ' (blocked link)';
    cell.append(indicator);
    options.onUrlBlocked?.({ value, reason: decision.reason });
    return undefined;
  }
  const anchor = document.createElement('a');
  anchor.href = decision.url.href;
  renderGridCellText(anchor, text);
  if (decision.url.hostname)
    anchor.setAttribute('aria-label', `${text} (${decision.url.hostname})`);
  hardenGridLink(
    anchor,
    decision.url,
    text,
    options.linkPolicy,
    options.onExternalLinkActivate,
  );
  cell.replaceChildren(anchor);
  return anchor;
}
