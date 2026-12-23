import { WarElement } from '../../base/war-element.js';
import { transferStructuralStyles } from './transfer-styles.js';
import { transferParts, transferTokenInventory, transferTokenName, type TransferPartState, type WarTransferTokenKey, type WarTransferTokenOverrides } from './transfer-theme.js';
import { emitTransferEvent } from './transfer-events.js';
import { emitWarning } from './transfer-api-bus.js';
import type { WarTransferList } from './war-transfer-list.js';
import type { WarTransferListHost } from './transfer-host.js';

/** Syncs theme. */
export function syncTheme(host: WarTransferListHost): void {
    const resolved = host.resolvedTheme;
    if (resolved === undefined) host.removeAttribute('data-war-theme');
    else if (host.getAttribute('data-war-theme') !== resolved)
      host.setAttribute('data-war-theme', resolved);
    if (host.isThemeInit && resolved !== host.resolvedThemeInternal)
      emitTransferEvent(host, 'themechange', 'onThemeChange', {
        theme: host.theme,
        resolved,
      });
    host.resolvedThemeInternal = resolved;
    host.isThemeInit = true;
  }

/** The documented tokens with their current computed values. */
export function getComputedTokens(host: WarTransferListHost): Array<{
    name: string;
    value: string;
    fallback: string;
    global: string;
  }> {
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

/** Sets instance-scoped token overrides. */
export function setTokens(host: WarTransferListHost, tokens: WarTransferTokenOverrides): void {
    host.tokens = { ...host.tokens, ...tokens };
  }

/** Handles reset tokens. */
export function applyResetTokens(host: WarTransferListHost): void {
    host.tokens = undefined;
  }

/** Syncs tokens. */
export function syncTokens(host: WarTransferListHost): void {
    const next = new Set<string>();
    for (const [k, v] of Object.entries(host.tokens ?? {})) {
      if (v === undefined) continue;
      const name = transferTokenName(k as WarTransferTokenKey);
      host.style.setProperty(name, v);
      next.add(name);
    }
    for (const name of host.appliedTokens)
      if (!next.has(name)) host.style.removeProperty(name);
    host.appliedTokens = next;
  }

/** Gets part state. */
export function getPartState(host: WarTransferListHost, el: Element): TransferPartState {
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

/** Syncs classes. */
export function syncClasses(host: WarTransferListHost): void {
    const map = host.classNames;
    const root = host.renderRoot;
    for (const el of root.querySelectorAll('[part]')) {
      const prev = host.appliedClasses.get(el);
      if (prev) el.classList.remove(...prev);
      if (!map) {
        host.appliedClasses.delete(el);
        continue;
      }
      const added: string[] = [];
      for (const name of (el.getAttribute('part') ?? '').split(/\s+/)) {
        const v = map[name];
        const cls = typeof v === 'function' ? v(getPartState(host, el)) : v;
        if (cls) added.push(...cls.split(/\s+/).filter(Boolean));
      }
      if (added.length) el.classList.add(...added);
      host.appliedClasses.set(el, added);
    }
    if (map)
      for (const k of Object.keys(map))
        if (!(transferParts as readonly string[]).includes(k))
          emitWarning(host, 'WTL-W002', `classNames key "${k}" is not a part`);
  }

/** The stylesheets currently in effect (the structural one when unstyled). */
export function getActiveStyles(host: WarTransferListHost): string[] {
    const own = (host.constructor as typeof WarTransferList).elementStyles;
    return own
      .filter((x) => !host.unstyled || x === transferStructuralStyles)
      .map((x) => ('cssText' in x ? x.cssText : ''));
  }

/** Syncs styles. */
export function syncStyles(host: WarTransferListHost): void {
    // An update can still run after the page (or a test's window) is gone.
    if (typeof CSSStyleSheet === 'undefined') return;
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

/** Handles animation end. */
export function handleAnimationEnd(host: WarTransferListHost, count: number): void {
    const ms =
      host.animation === 'none' || host.reducedMotionActive
        ? 0
        : host.animationDuration +
          host.animationStagger * Math.max(0, count - 1);
    setTimeout(() => {
      host.entering.clear();
      host.requestUpdate();
      emitTransferEvent(host, 'transferanimationend', 'onTransferAnimationEnd', { count });
    }, ms);
  }
