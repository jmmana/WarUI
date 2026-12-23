import type * as Layout from './features/layout.js';
import type * as Resize from './features/resize.js';
import type * as Routing from './features/routing.js';
import { devWarn } from '../../base/dev-warn.js';
import { enumOr } from '../../base/variants.js';
import type { WarDrawerState, WarDrawerReason, WarDrawerMetrics, WarDrawerLifecycleDetail, WarDrawerSizeDetail } from './drawer-types.js';
import { PLACEMENTS, DIRECTION_SCAN_LIMIT } from './drawer-constants.js';
import type { DrawerHost } from './drawer-host.js';
import type { WarDrawer } from './war-drawer.js';

/** Executes prefetchContent for WarDrawer. */
export function prefetchContent(host: DrawerHost): Promise<void> {
  host.contentLoad ??= (async () => {
    if (!host.loadContent) return;
    host.contentState = 'loading';
    try {
      const content = await host.loadContent();
      host.append(
        typeof content === 'string'
          ? host.ownerDocument.createTextNode(content)
          : content,
      );
      host.contentState = 'ready';
      host.emit('content-loaded', {});
    } catch (error) {
      host.contentState = 'error';
      host.emit('content-error', { message: String(error) });
    }
  })();
  return host.contentLoad;
}

/** Computes metrics for WarDrawer. */
export function metrics(host: DrawerHost): WarDrawerMetrics {
  return {
    mode: host.mode,
    open: host.mode === 'permanent' || host.target,
    placement: host.resolvedPlacement,
    size: host.pixels(),
  };
}

/** Executes applyModeMap for WarDrawer. */
export function applyModeMap(host: DrawerHost): void {
  host.feature<typeof Layout>('layout')?.applyModeMap(host as unknown as WarDrawer);
}

/** Executes restoreContent for WarDrawer. */
export function restoreContent(host: DrawerHost): void {
  host.feature<typeof Layout>('layout')?.restoreContent(host as unknown as WarDrawer);
}

/** Executes syncContent for WarDrawer. */
export function syncContent(host: DrawerHost): void {
  host.feature<typeof Layout>('layout')?.syncContent(host as unknown as WarDrawer);
}

/** Computes snaps for WarDrawer. */
export function snaps(host: DrawerHost): string[] {
  return host.snapPoints
    .split(',')
    .map((point) => point.trim())
    .filter(Boolean);
}

/** Executes snapTo for WarDrawer. */
export function snapTo(host: DrawerHost, index: number): void {
  host.feature<typeof Resize>('resize')?.snapTo(host as unknown as WarDrawer, index);
}

/** Executes resetSize for WarDrawer. */
export function resetSize(host: DrawerHost): void {
  host.resized = '';
  host.feature<typeof Resize>('resize')?.store(host as unknown as WarDrawer, null);
  host.requestUpdate();
}

/** Computes vertical for WarDrawer. */
export function vertical(host: DrawerHost): boolean {
  return ['top', 'bottom'].includes(host.resolvedPlacement);
}

/** Executes panelElement for WarDrawer. */
export function panelElement(host: DrawerHost): HTMLElement | null {
  return host.renderRoot.querySelector<HTMLElement>('.panel');
}

/** Executes pixels for WarDrawer. */
export function pixels(host: DrawerHost): number {
  const panel = host.panelElement();
  if (!panel) return 0;
  return host.vertical ? panel.offsetHeight : panel.offsetWidth;
}

/** Executes room for WarDrawer. */
export function room(self: DrawerHost): number {
  const root = self.renderRoot.querySelector<HTMLElement>('.root');
  const host =
    self.mode === 'permanent' ? self.parentElement : (root ?? undefined);
  const size = self.vertical ? host?.clientHeight : host?.clientWidth;
  return size || (self.vertical ? window.innerHeight : window.innerWidth);
}

/** Computes growth for WarDrawer. */
export function growth(host: DrawerHost): number {
  return ['left', 'top'].includes(host.resolvedPlacement) ? 1 : -1;
}

/** Executes snapPixels for WarDrawer. */
export function snapPixels(host: DrawerHost): number[] {
  const room = host.room();
  const root = parseFloat(
    getComputedStyle(document.documentElement).fontSize,
  );
  return host.snaps.map((snap) => {
    const value = parseFloat(snap);
    if (snap.endsWith('px')) return value;
    if (snap.endsWith('rem')) return value * (root || 16);
    return (value / 100) * room;
  });
}

/** Executes writeHash for WarDrawer. */
export function writeHash(host: DrawerHost, open: boolean): void {
  host.feature<typeof Routing>('routing')?.writeHash(host as unknown as WarDrawer, open);
}

/** Executes syncBack for WarDrawer. */
export function syncBack(host: DrawerHost, open: boolean): void {
  host.feature<typeof Routing>('routing')?.syncBack(host as unknown as WarDrawer, open);
}

/** Executes detectDirection for WarDrawer. */
export function detectDirection(host: DrawerHost, text: string): 'ltr' | 'rtl' | null {
  const strong = /[\p{L}]/u;
  const rtl =
    /[\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}\p{Script=Thaana}\p{Script=Nko}]/u;
  for (const char of text.slice(0, DIRECTION_SCAN_LIMIT)) {
    if (char === '\u200f' || char === '\u202b' || char === '\u2067')
      return 'rtl';
    if (char === '\u200e' || char === '\u202a' || char === '\u2066')
      return 'ltr';
    if (!strong.test(char)) continue;
    return rtl.test(char) ? 'rtl' : 'ltr';
  }
  return null;
}

/** Executes syncDirection for WarDrawer. */
export function syncDirection(host: DrawerHost): void {
  let next: 'ltr' | 'rtl' | null = null;
  if (
    host.getAttribute('dir') === 'auto' &&
    host.directionSource !== 'locale'
  ) {
    const node = host.directionSelector
      ? host.querySelector(host.directionSelector)
      : (host.renderRoot.querySelector('[part="heading"]') ?? host);
    const text = node?.textContent ?? '';
    if (text === host.detectedText) next = host.detected;
    else {
      host.detectedText = text;
      next = host.detectDirection(text);
    }
  }
  if (next === host.detected) return;
  host.detected = next;
  host.requestUpdate();
  host.emit('direction-change', { direction: next ?? host.i18n.direction });
}

/** Executes syncOffsets for WarDrawer. */
export function syncOffsets(host: DrawerHost): void {
  host.feature<typeof Layout>('layout')?.syncOffsets(host as unknown as WarDrawer);
}

/** Executes requestedSize for WarDrawer. */
export function requestedSize(host: DrawerHost): string {
  if (host.fullscreen) return '100%';
  if (host.collapsed && !host.peeking) return host.railSize;
  if (host.resized) return host.resized;
  const snap = host.snaps[host.snapIndex];
  if (snap) return snap;
  const match = host.feature<typeof Resize>('resize')?.breakpoint(host as unknown as WarDrawer);
  if (match !== undefined) return host.sizeMap![match]!;
  return host.size;
}

/** Executes mountContent for WarDrawer. */
export function mountContent(host: DrawerHost, reason: WarDrawerReason): void {
  const template =
    host.querySelector<HTMLTemplateElement>(':scope > template');
  if (!template || host.content.length > 0) return;
  const fragment = document.importNode(template.content, true);
  host.content = [...fragment.childNodes];
  host.append(fragment);
  host.emit<WarDrawerLifecycleDetail>('content-ready', { reason });
}

/** Executes destroyContent for WarDrawer. */
export function destroyContent(host: DrawerHost, reason: WarDrawerReason): void {
  if (!host.destroyOnClose || host.content.length === 0) return;
  if (host.keepMounted)
    devWarn('war-drawer', 'destroy-on-close overrides keep-mounted.');
  for (const node of host.content.splice(0))
    node.parentNode?.removeChild(node);
  host.emit<WarDrawerLifecycleDetail>('content-destroyed', { reason });
}

/** Computes state for WarDrawer. */
export function state(host: DrawerHost): WarDrawerState {
  return host.phase;
}

/** Computes resolvedPlacement for WarDrawer. */
export function resolvedPlacement(host: DrawerHost): 'left' | 'right' | 'top' | 'bottom' {
  const placement = enumOr(host.placement, PLACEMENTS, 'end');
  if (placement !== 'start' && placement !== 'end') return placement;
  const scoped = host.closest('[dir]')?.getAttribute('dir');
  const rtl =
    (host.detected ??
      (scoped === 'rtl' || scoped === 'ltr'
        ? scoped
        : host.i18n.direction)) === 'rtl';
  return (placement === 'start') !== rtl ? 'left' : 'right';
}

/** Handles measureScrollEnd callback for WarDrawer. */
export function measureScrollEnd(host: DrawerHost): void {
  const body = host.renderRoot.querySelector<HTMLElement>('.body');
  if (!body) return;
  host.scrolledToEnd =
    body.scrollHeight - body.clientHeight - body.scrollTop <= 1;
}

/** Executes reportSize for WarDrawer. */
export function reportSize(host: DrawerHost): void {
  const panel = host.renderRoot.querySelector<HTMLElement>('.panel');
  if (!panel) return;
  const vertical = ['top', 'bottom'].includes(host.resolvedPlacement);
  const size = vertical ? panel.offsetHeight : panel.offsetWidth;
  if (size === 0 || size === host.lastSize) return;
  host.lastSize = size;
  host.syncContent();
  host.syncOffsets();
  host.emit<WarDrawerSizeDetail>('size-change', { size });
}
