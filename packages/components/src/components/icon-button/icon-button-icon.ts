import 'lit';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import { DEFAULT_ICON_SET, isIconName, resolveWarIcon, type WarIconLookup, type WarResolvedIcon } from './icon-registry.js';
import { safeIconUrl, sanitizeSvg } from './icon-sanitizer.js';
import type { WarIconErrorReason, IconView } from './icon-button-types.js';
import { FONT_SHEETS } from './icon-button-constants.js';
import type { IconButtonHost } from './icon-button-host.js';
import type { WarIconButton } from './war-icon-button.js';

/** Computes effectiveSpec for WarIconButton. @exception default-path */
export function effectiveSpec(host: IconButtonHost): string {
  const active = String(host.activeIcon ?? '').trim();
  return host.active && active ? active : String(host.icon ?? '').trim();
}

/** Computes effectiveFilled for WarIconButton. @exception default-path */
export function effectiveFilled(host: IconButtonHost): boolean {
  return (
    host.filled || (host.active && !String(host.activeIcon ?? '').trim())
  );
}

/** Executes refreshIcon for WarIconButton. @exception default-path */
export function refreshIcon(host: IconButtonHost): void {
  const spec = host.effectiveSpec;
  const waiting = host.lazy && !host.visible;
  const set = host.iconSet || DEFAULT_ICON_SET;
  const key = [spec, set, host.effectiveFilled, waiting].join('\0');
  if (key === host.requestKey) return;
  host.requestKey = key;
  const token = ++host.token;
  if (!spec) {
    host.view = { state: 'idle' };
    return;
  }
  if (waiting) {
    host.view = { state: 'loading' };
    return;
  }
  if (spec.startsWith('<')) {
    const node = sanitizeSvg(spec, host.ownerDocument);
    host.view = node ? { state: 'ready', node } : host.fail('invalid', spec);
    return;
  }
  if (/^(https?:|data:|\/|\.\.?\/|\/\/)/i.test(spec) || /[./]/.test(spec)) {
    const url = safeIconUrl(spec);
    host.view = url ? { state: 'ready', url } : host.fail('invalid', spec);
    return;
  }
  if (spec.split(':').length > 2) {
    host.view = host.fail('invalid', spec);
    return;
  }
  const [setName, name] = spec.includes(':') ? spec.split(':') : [set, spec];
  if (!isIconName(setName) || !isIconName(name)) {
    host.view = host.fail('invalid', spec);
    return;
  }
  const result = resolveWarIcon(setName, name, host.effectiveFilled);
  if (result instanceof Promise) {
    host.view = { state: 'loading' };
    result.then(
      (lookup) => {
        if (token === host.token) host.view = host.viewOf(lookup, spec);
      },
      () => {
        if (token === host.token) host.view = host.fail('load-failed', spec);
      },
    );
  } else {
    host.view = host.viewOf(result, spec);
  }
}

/** Executes viewOf for WarIconButton. */
export function viewOf(host: IconButtonHost, lookup: WarIconLookup, spec: string): IconView {
  const icon: WarResolvedIcon | undefined = lookup.icon;
  if (!icon)
    return host.fail(lookup.failed ? 'load-failed' : 'not-found', spec);
  if (lookup.pairMissing) {
    devWarn(
      'war-icon-button',
      `no filled pair for "${spec}"; showing the outlined icon.`,
      (host.constructor as unknown as typeof WarIconButton).development || isDevMode(),
    );
  }
  if (icon.kind === 'font') {
    return {
      state: 'ready',
      font: icon.className,
      owner: icon.owner,
      ...(icon.css ? { css: icon.css } : {}),
    };
  }
  if (icon.kind === 'sprite') {
    const sprite = host.spriteHref(icon.href, icon.id);
    return sprite ? { state: 'ready', sprite } : host.fail('invalid', spec);
  }
  const node = sanitizeSvg(icon.markup, host.ownerDocument);
  return node ? { state: 'ready', node } : host.fail('invalid', spec);
}

/** Executes spriteHref for WarIconButton. */
export function spriteHref(host: IconButtonHost, href: string, id: string): string | undefined {
  const base = safeIconUrl(href)?.split('#')[0];
  if (!base || /^data:/i.test(base)) return undefined;
  // Only same-origin sprite files are used; anything else is refused.
  try {
    const view = host.ownerDocument.defaultView;
    const origin = new URL(base, host.ownerDocument.baseURI).origin;
    if (!view || origin !== view.location.origin) return undefined;
  } catch {
    return undefined;
  }
  return `${base}#${id}`;
}

/** Executes fail for WarIconButton. */
export function fail(host: IconButtonHost, reason: WarIconErrorReason, icon: string): IconView {
  host.pendingError = { reason, icon };
  host.requestUpdate();
  return { state: 'fallback' };
}

/** Executes syncSlotted for WarIconButton. @exception default-path */
export function syncSlotted(host: IconButtonHost): void {
  const slot =
    host.renderRoot.querySelector<HTMLSlotElement>('slot:not([name])');
  const nodes = slot?.assignedNodes({ flatten: true }) ?? [];
  host.hasSlotted = nodes.some(
    (node) =>
      node.nodeType === 1 ||
      (node.nodeType === 3 && !!node.textContent?.trim()),
  );
}

/** Executes adoptCss for WarIconButton. */
export function adoptCss(host: IconButtonHost, owner: object, css: string | undefined): void {
  if (!css || typeof CSSStyleSheet === 'undefined') return;
  let sheet = FONT_SHEETS.get(owner);
  if (!sheet) {
    try {
      sheet = new CSSStyleSheet();
      sheet.replaceSync(css);
    } catch {
      return;
    }
    FONT_SHEETS.set(owner, sheet);
  }
  const root = host.renderRoot as ShadowRoot;
  if (!root.adoptedStyleSheets || host.fontSheet === sheet) return;
  const rest = root.adoptedStyleSheets.filter((x) => x !== host.fontSheet);
  root.adoptedStyleSheets = [...rest, sheet];
  host.fontSheet = sheet;
}

/** Handles handleIconError callback for WarIconButton. */
export function handleIconError(host: IconButtonHost): void {
  host.view = host.fail('load-failed', host.effectiveSpec);
}

/** Handles handleImageError callback for WarIconButton. */
export function handleImageError(host: IconButtonHost): void {
  host.imageFailed = true;
  host.pendingError = { reason: 'load-failed', icon: host.image ?? '' };
}
