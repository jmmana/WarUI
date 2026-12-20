import type { PropertyValues } from 'lit';
import type { VirtualScrollerHost } from './virtual-scroller-host.js';
import { virtualScrollerDensities, virtualScrollerSizeTokens } from './virtual-scroller-theme.js';
import { handleRangeOf } from './virtual-scroller-size-layout.js';
import { setScroll } from './virtual-scroller-scroll-tracking.js';
import { getViewportEl } from './virtual-scroller-viewport-metrics.js';
import { handleKeyOf } from './virtual-scroller-physical-offsets.js';

/** Executes applyDensity for WarVirtualScroller. */
export function applyDensity(host: VirtualScrollerHost): void {
  const raw = host.density as string;
  if (raw !== 'standard') host.densityTouched = true;
  if (!host.densityTouched) return;
  const names = {
    compact: 'compact',
    standard: 'standard',
    comfortable: 'comfortable',
    spacious: 'comfortable',
  } as const;
  const mapped = names[raw as keyof typeof names] ?? 'standard';
  if (mapped === host.lastDensityName) return;
  const preset = virtualScrollerDensities[mapped];
  const first = handleRangeOf(host).visibleStart;
  const within = host.scrollOffset - host.offsetOf(first);
  const had = host.lastDensityName !== '';
  host.lastDensityName = mapped;
  host.style.setProperty('--war-vs-density-scale', String(preset.scale));
  host.style.setProperty(
    '--war-vs-item-padding-block',
    `${preset.paddingBlock}px`,
  );
  host.setAttribute('data-density', mapped);
  const userSet = host.itemSize !== 32 && host.itemSize !== host.autoItemSize;
  if (!userSet) {
    host.autoItemSize = preset.itemSize;
    host.itemSize = preset.itemSize;
  }
  host.send('densitychange', { density: mapped, itemSize: host.itemSize });
  if (had)
    void host.updateComplete.then(() =>
      setScroll(host, host.offsetOf(first) + within),
    );
}

/** Executes applyClassHooks for WarVirtualScroller. */
export function applyClassHooks(host: VirtualScrollerHost): void {
  const prefix = host.classPrefix || 'war-vs';
  const port = getViewportEl(host);
  if (port) {
    const before = host.ownedClasses.get(port) ?? [];
    port.classList.remove(...before);
    const now = [
      ...host.viewportClass.split(/\s+/).filter(Boolean),
      ...(host.flagScrolling ? [`${prefix}--scrolling`] : []),
    ];
    port.classList.add(...now);
    host.ownedClasses.set(port, now);
  }
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>('.item')) {
    const index = Number(node.dataset.index);
    const state = {
      focused: host.focusAt === index && host.focusKey !== undefined,
      selected:
        host.selectionMode !== 'none' && host.isSelected(handleKeyOf(host, index)),
      active: index === host.activeIndex,
      scrolling: host.flagScrolling,
    };
    const before = host.ownedClasses.get(node) ?? [];
    node.classList.remove(...before);
    const user = host.itemClass?.(host.itemAt(index), index, state) ?? [];
    const now = [
      ...(state.focused ? [`${prefix}__item--focused`] : []),
      ...(state.selected ? [`${prefix}__item--selected`] : []),
      ...(state.active ? [`${prefix}__item--active`] : []),
      ...(Array.isArray(user) ? user : user.split(/\s+/)).filter(Boolean),
    ];
    node.classList.add(...now);
    host.ownedClasses.set(node, now);
  }
}

/** Executes themeUpdated for WarVirtualScroller. */
export function handleThemeUpdated(host: VirtualScrollerHost, changed: PropertyValues): void {
  const theme = host.resolvedTheme;
  if (theme !== host.lastTheme) {
    const first = host.lastTheme === '';
    host.lastTheme = theme;
    host.setAttribute('data-war-theme', theme);
    if (!first) host.send('themechange', { theme, requested: host.theme });
  }
  if (changed.has('themeTokens')) {
    const next = host.themeTokens ?? {};
    for (const name of host.appliedTokens)
      if (!(name in next)) host.style.removeProperty(name);
    host.appliedTokens = new Set(Object.keys(next));
    for (const [name, value] of Object.entries(next))
      host.style.setProperty(name, value);
    if (
      Object.keys(next).some((n) => virtualScrollerSizeTokens.includes(n)) &&
      changed.get('themeTokens') !== undefined
    )
      host.remeasure();
  }
  applyDensity(host);
  if (host.scrollbar !== null) {
    const effective = host.resolvedScrollbar;
    if (host.customScrollbar !== (effective === 'overlay'))
      host.customScrollbar = effective === 'overlay';
    if (host.scrollbar === 'auto' && effective === 'native') {
      if (host.lastFallback !== 'forced-colors') {
        host.lastFallback = 'forced-colors';
        host.send('scrollbarfallback', { reason: 'forced-colors' });
      }
    } else host.lastFallback = '';
  }
  applyClassHooks(host);
  if (host.styleInjection !== 'constructable' && host.shadowRoot)
    host.shadowRoot.adoptedStyleSheets = [];
  if (host.devDiagnostics) handleDiagnoseStyles(host);
}

/** Executes diagnoseStyles for WarVirtualScroller. */
export function handleDiagnoseStyles(host: VirtualScrollerHost): void {
  for (const node of host.renderRoot.querySelectorAll<HTMLElement>('.item')) {
    const child = node.firstElementChild as HTMLElement | null;
    const margin = child?.style.margin || child?.style.marginTop;
    if (margin && margin !== '0' && margin !== '0px')
      handleStyleWarn(host, 'item-margin', 'items must not use margins; use gap or padding');
    const transition = child?.style.transition ?? '';
    if (/\b(height|width|top|left|margin|padding|all)\b/.test(transition))
      handleStyleWarn(host, 'size-transition', 'size-affecting transitions break measurement');
  }
}

/** Computes resolvedTheme for WarVirtualScroller. */
export function getResolvedTheme(host: VirtualScrollerHost): 'light' | 'dark' | 'high-contrast' {
  if (host.theme !== 'auto') return host.theme;
  return typeof matchMedia === 'function' &&
    matchMedia('(prefers-color-scheme: dark)').matches
    ? 'dark'
    : 'light';
}

/** Computes resolvedScrollbar for WarVirtualScroller. */
export function getResolvedScrollbar(host: VirtualScrollerHost): 'native' | 'overlay' {
  if (host.scrollbar === 'native') return 'native';
  if (host.scrollbar === null)
    return host.customScrollbar ? 'overlay' : 'native';
  const forced =
    typeof matchMedia === 'function' &&
    matchMedia('(forced-colors: active)').matches;
  return forced || host.forcedColors === 'active' ? 'native' : 'overlay';
}

/** Executes styleWarn for WarVirtualScroller. */
export function handleStyleWarn(host: VirtualScrollerHost, kind: string, message: string): void {
  if (!host.devDiagnostics || host.warnedStyle.has(kind)) return;
  host.warnedStyle.add(kind);
  host.send('stylewarning', { kind, message });
}
