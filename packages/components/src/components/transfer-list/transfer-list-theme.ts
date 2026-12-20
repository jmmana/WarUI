import { WarElement } from '../../base/war-element.js';
import { transferIsRtlLocale } from './transfer-i18n.js';
import { handleFire, handleWarn } from './transfer-list-events.js';
import type { TransferListHost } from './transfer-list-host.js';
import { getTransferListInternals } from './transfer-list-internals.js';
import { getLoc } from './transfer-list-messages.js';
import { transferStructuralStyles } from './transfer-styles.js';
import { transferTokenInventory, handleTransferTokenName } from './transfer-theme-tokens.js';
import { transferParts } from './transfer-theme-parts.js';
import type { TransferPartState, WarTransferTokenKey, WarTransferTokenOverrides } from './transfer-theme.js';
import type { WarTransferList } from './war-transfer-list.js';

/** Executes isRtl for WarTransferList. */
export function isRtl(host: TransferListHost): boolean {
  if (host.direction === 'rtl') return true;
  if (host.pseudoOptions?.forceRtl && host.locale?.startsWith('qps'))
    return true;
  const own = host.getAttribute('dir');
  if (own === 'rtl' || own === 'ltr') return own === 'rtl';
  if (host.inheritDir) {
    const up = host.parentElement?.closest('[dir=rtl],[dir=ltr]');
    if (up) return up.getAttribute('dir') === 'rtl';
  }
  return transferIsRtlLocale(getLoc(host));
}

/** Handles onScheme callback for WarTransferList. */
export function handleScheme(host: TransferListHost): void {
  host.requestUpdate();
}

/** Computes resolvedTheme for WarTransferList. */
export function getResolvedTheme(host: TransferListHost): string | undefined {
  const own = host.theme;
  let theme: string | undefined =
    own && own !== 'inherit'
      ? own
      : (host.parentElement
          ?.closest('[data-war-theme]')
          ?.getAttribute('data-war-theme') ?? undefined);
  if (theme === 'auto')
    theme =
      typeof matchMedia === 'function' &&
      matchMedia('(prefers-color-scheme: dark)').matches
        ? 'dark'
        : 'light';
  return theme;
}

/** Executes themeSync for WarTransferList. */
export function handleThemeSync(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const resolved = host.resolvedTheme;
  if (resolved === undefined) host.removeAttribute('data-war-theme');
  else if (host.getAttribute('data-war-theme') !== resolved)
    host.setAttribute('data-war-theme', resolved);
  if (internals.themeInit && resolved !== internals.resolvedTheme)
    handleFire(host, 'themechange', 'onThemeChange', {
      theme: host.theme,
      resolved,
    });
  internals.resolvedTheme = resolved;
  internals.themeInit = true;
}

/** Executes getComputedTokens for WarTransferList. */
export function getComputedTokens(host: TransferListHost): Array<{ name: string; value: string; fallback: string; global: string; }> {
  const cs =
    typeof getComputedStyle === 'function'
      ? getComputedStyle(host)
      : undefined;
  return transferTokenInventory.map((t) => ({
    name: t.name,
    global: t.global,
    fallback: t.fallback,
    value:
      host.style.getPropertyValue(t.name) ||
      cs?.getPropertyValue(t.name).trim() ||
      '',
  }));
}

/** Executes setTokens for WarTransferList. */
export function setTokens(host: TransferListHost, tokens: WarTransferTokenOverrides): void {
  host.tokens = { ...host.tokens, ...tokens };
}

/** Executes resetTokens for WarTransferList. */
export function handleResetTokens(host: TransferListHost): void {
  host.tokens = undefined;
}

/** Executes tokenSync for WarTransferList. */
export function formatTokenSync(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const next = new Set<string>();
  for (const [k, v] of Object.entries(host.tokens ?? {})) {
    if (v === undefined) continue;
    const name = handleTransferTokenName(k as WarTransferTokenKey);
    host.style.setProperty(name, v);
    next.add(name);
  }
  for (const name of internals.appliedTokens)
    if (!next.has(name)) host.style.removeProperty(name);
  internals.appliedTokens = next;
}

/** Executes partState for WarTransferList. */
export function handlePartState(host: TransferListHost, el: Element): TransferPartState {
  const row = el.closest('.item');
  const holder = row ?? el;
  return {
    selected: holder.getAttribute('aria-selected') === 'true',
    disabled:
      holder.getAttribute('aria-disabled') === 'true' ||
      (el as HTMLButtonElement).disabled === true,
    focused: holder.hasAttribute('data-focus-visible'),
    side: el.closest('[data-side]')?.getAttribute('data-side') ?? '',
  };
}

/** Executes classSync for WarTransferList. */
export function handleClassSync(host: TransferListHost): void {
  const internals = getTransferListInternals(host);
  const map = host.classNames;
  const root = host.renderRoot;
  for (const el of root.querySelectorAll('[part]')) {
    const prev = internals.appliedClasses.get(el);
    if (prev) el.classList.remove(...prev);
    if (!map) {
      internals.appliedClasses.delete(el);
      continue;
    }
    const added: string[] = [];
    for (const name of (el.getAttribute('part') ?? '').split(/\s+/)) {
      const v = map[name];
      const cls = typeof v === 'function' ? v(handlePartState(host, el)) : v;
      if (cls) added.push(...cls.split(/\s+/).filter(Boolean));
    }
    if (added.length) el.classList.add(...added);
    internals.appliedClasses.set(el, added);
  }
  if (map)
    for (const k of Object.keys(map))
      if (!(transferParts as readonly string[]).includes(k))
        handleWarn(host, 'WTL-W002', `classNames key "${k}" is not a part`);
}

/** Executes getActiveStyles for WarTransferList. */
export function getActiveStyles(host: TransferListHost): string[] {
  const own = (host.constructor as typeof WarTransferList).elementStyles;
  return own
    .filter((x) => !host.unstyled || x === transferStructuralStyles)
    .map((x) => ('cssText' in x ? x.cssText : ''));
}

/** Executes styleSync for WarTransferList. */
export function handleStyleSync(host: TransferListHost): void {
  const root = host.renderRoot as ShadowRoot;
  const own = (host.constructor as typeof WarTransferList).elementStyles;
  const keep = (x: unknown): boolean =>
    !host.unstyled ||
    x === transferStructuralStyles ||
    x === WarElement.styles;
  const adopted = root.adoptedStyleSheets as CSSStyleSheet[] | undefined;
  if (adopted?.length) {
    root.adoptedStyleSheets = own
      .filter(keep)
      .map((x) =>
        x instanceof CSSStyleSheet ? x : (x.styleSheet as CSSStyleSheet),
      )
      .filter(Boolean);
    return;
  }
  const tags = root.querySelectorAll('style');
  own.forEach((x, i) => {
    const tag = tags[i];
    if (tag) tag.media = keep(x) ? '' : 'not all';
  });
}

/** Executes setTab for WarTransferList. */
export function setTab(host: TransferListHost, tab: 'source' | 'target'): void {
  if (tab === host.activeTab) return;
  host.activeTab = tab;
  handleFire(host, 'tabchange', 'onTabChange', { tab });
}

/** Executes tooltips for WarTransferList. */
export function formatTooltips(host: TransferListHost): void {
  if (!host.showOverflowTooltip && host.itemOverflow !== 'ellipsis') return;
  for (const text of host.renderRoot.querySelectorAll<HTMLElement>(
    '.item .text:not(.middle)',
  )) {
    const row = text.closest<HTMLElement>('.item');
    const full =
      row?.getAttribute('aria-label') ?? text.textContent?.trim() ?? '';
    if (text.scrollWidth > text.clientWidth)
      text.title = host.tooltipTemplate ? host.tooltipTemplate(full) : full;
    else text.removeAttribute('title');
  }
}
