import { themes } from '@warlockcode/warui-themes';
import { closestAttribute } from '../../base/locale-watch.js';
import { WarUIConfig } from '../../base/war-ui-config.js';
import { warScrollAreaLocales, type WarScrollAreaMessages } from './scroll-area-messages.js';
import type { WarScrollAreaVisibility, WarScrollAreaVariant, WarScrollAreaShadows } from './scroll-area-types.js';
import { css } from './scroll-area-constants.js';
import type { ScrollAreaHost } from './scroll-area-host.js';
import type { WarScrollArea } from './war-scroll-area.js';

/** Computes config for WarScrollArea. */
export function config(host: ScrollAreaHost) {
  return WarUIConfig.get().scrollArea ?? {};
}

/** Computes resolvedVariant for WarScrollArea. */
export function resolvedVariant(host: ScrollAreaHost): WarScrollAreaVariant {
  return host.variant ?? host.config.variant ?? 'overlay';
}

/** Computes resolvedVisibility for WarScrollArea. */
export function resolvedVisibility(host: ScrollAreaHost): WarScrollAreaVisibility {
  return (
    host.scrollbarVisibility ?? host.config.scrollbarVisibility ?? 'auto'
  );
}

/** Computes resolvedShadows for WarScrollArea. */
export function resolvedShadows(host: ScrollAreaHost): WarScrollAreaShadows {
  return host.scrollShadows ?? host.config.scrollShadows ?? 'none';
}

/** Computes isNative for WarScrollArea. */
export function isNative(host: ScrollAreaHost): boolean {
  if (host.scrollbar !== 'auto') return host.scrollbar === 'native';
  return !!host.ownerDocument.defaultView?.matchMedia?.('(pointer: coarse)')
    .matches;
}

/** Computes reducedMotion for WarScrollArea. */
export function reducedMotion(host: ScrollAreaHost): boolean {
  const respect =
    WarUIConfig.get().respectReducedMotion ?? host.respectReducedMotion;
  return (
    respect &&
    !!host.ownerDocument.defaultView?.matchMedia?.(
      '(prefers-reduced-motion: reduce)',
    ).matches
  );
}

/** Computes resolvedLocale for WarScrollArea. */
export function resolvedLocale(host: ScrollAreaHost): string {
  return (
    host.locale ||
    WarUIConfig.get().locale ||
    closestAttribute(host, 'lang') ||
    'en'
  );
}

/** Computes text for WarScrollArea. */
export function text(host: ScrollAreaHost): WarScrollAreaMessages {
  const locale = host.resolvedLocale.toLowerCase();
  return {
    ...warScrollAreaLocales['en']!,
    ...(warScrollAreaLocales[locale] ??
      warScrollAreaLocales[locale.split('-')[0]!]),
    ...WarUIConfig.get().i18n,
    ...host.messages,
  };
}

/** Executes formatNumber for WarScrollArea. */
export function formatNumber(host: ScrollAreaHost, value: number, options: Intl.NumberFormatOptions = {},): string {
  const system = host.numberingSystem ? `-u-nu-${host.numberingSystem}` : '';
  try {
    return new Intl.NumberFormat(
      host.resolvedLocale + system,
      options,
    ).format(value);
  } catch {
    return String(value);
  }
}

/** Executes isolate for WarScrollArea. */
export function isolate(host: ScrollAreaHost, value: string): string {
  return host.isolateBidi && /[֐-ࣿ]/.test(value) ? `⁨${value}⁩` : value;
}

type StyleSetter = (node: HTMLElement, name: string, value: string) => void;

/** Applies scroll-padding insets, bar offsets, zoom, virtual spacer, and snap child styles. */
function applyInsetAndThemeStyles(host: ScrollAreaHost, viewport: HTMLElement, content: HTMLElement, set: StyleSetter): void {
  const insets = {
    'scroll-padding-block-start': host.insetTop,
    'scroll-padding-block-end': host.insetBottom,
    'scroll-padding-inline-start': host.insetStart,
    'scroll-padding-inline-end': host.insetEnd,
  };
  for (const [name, value] of Object.entries(insets))
    set(viewport, name, value ? `${value}px` : '');
  const bar = host.renderRoot.querySelector<HTMLElement>(
    '[part~="scrollbar-y"]',
  )!;
  set(bar, 'inset-block-start', host.insetTop ? `${host.insetTop}px` : '');
  set(
    bar,
    'inset-block-end',
    host.insetBottom ? `${host.insetBottom}px` : '',
  );
  set(
    viewport,
    'touch-action',
    host.momentum !== 'native' ? 'none' : host.zoomable ? 'pan-x pan-y' : '',
  );
  set(viewport, 'cursor', host.dragToScroll ? 'grab' : '');
  set(content, 'zoom', host.zoom !== 1 ? String(host.zoom) : '');
  const spacer =
    host.renderRoot.querySelector<HTMLElement>('[part~="spacer"]')!;
  set(
    spacer,
    'min-block-size',
    host.virtualSize ? `${host.virtualSize}px` : '',
  );
  set(host, '--war-scroll-size', host.thickness ? `${host.thickness}px` : '');
  set(
    host,
    '--war-scroll-hover-size',
    host.hoverSize ? `${host.hoverSize}px` : '',
  );
  set(
    host,
    '--war-scroll-shadow-size',
    host.edgeSize ? `${host.edgeSize}px` : '',
  );
  if (host.snap !== 'none')
    for (const child of host.items()) {
      child.style.setProperty('scroll-snap-align', host.snapAlign);
      child.style.setProperty('scroll-snap-stop', host.snapStop);
    }
  host.applyTheme();
}

/** Applies host dimensions and overflow properties. */
function applyHostBoxStyles(host: ScrollAreaHost, viewport: HTMLElement, set: StyleSetter): void {
  host.setAttribute('data-variant', host.resolvedVariant);
  host.setAttribute('data-size', host.size ?? host.config.size ?? 'md');
  host.toggleAttribute('data-native', host.isNative);
  host.toggleAttribute('data-reduced-motion', host.reducedMotion);
  const base = host.renderRoot.querySelector<HTMLElement>('[part~="base"]')!;
  const sizing = (value: string | number | undefined) =>
    value === undefined || value === '' ? '' : css(value);
  set(base, 'block-size', sizing(host.height));
  set(base, 'max-block-size', sizing(host.maxHeight));
  set(base, 'inline-size', sizing(host.width));
  set(base, 'max-inline-size', sizing(host.maxWidth));
  const x =
    host.overflowX ?? (host.orientation === 'vertical' ? 'hidden' : 'auto');
  const y =
    host.overflowY ?? (host.orientation === 'horizontal' ? 'hidden' : 'auto');
  set(viewport, 'overflow-x', host.locked ? 'hidden' : x);
  set(viewport, 'overflow-y', host.locked ? 'hidden' : y);
}

/** Applies scrollbar gutter, overscroll behavior, and scroll-snap styles. */
function applyGutterAndSnapStyles(host: ScrollAreaHost, viewport: HTMLElement, set: StyleSetter): void {
  const area = host.renderRoot.querySelector<HTMLElement>('[part~="area"]')!;
  // Reserve room for the bar so content never sits under it.
  const reserve =
    !host.isNative &&
    (host.gutter !== 'auto' ||
      (host.resolvedVariant === 'classic' &&
        viewport.scrollHeight > viewport.clientHeight));
  const size = 'var(--war-scroll-gutter-size, var(--_size))';
  set(area, 'padding-inline-end', reserve ? size : '');
  set(
    area,
    'padding-inline-start',
    reserve && host.gutter === 'both' ? size : '',
  );
  set(
    viewport,
    'scrollbar-gutter',
    host.isNative && host.gutter !== 'auto'
      ? host.gutter === 'both'
        ? 'stable both-edges'
        : 'stable'
      : '',
  );
  set(
    viewport,
    'overscroll-behavior',
    host.chain === 'none'
      ? 'contain'
      : host.overscroll === 'auto'
        ? ''
        : host.overscroll,
  );
  set(
    viewport,
    'scroll-snap-type',
    host.snap === 'none'
      ? ''
      : `${host.orientation === 'horizontal' ? 'x' : host.orientation === 'both' ? 'both' : 'y'} ${host.snap}`,
  );
  set(viewport, 'overflow-anchor', host.anchor === 'none' ? 'none' : '');
}

/** Executes applyStyles for WarScrollArea. */
export function applyStyles(host: ScrollAreaHost): void {
  const viewport = host.viewport;
  if (!viewport) return;
  const content = host.renderRoot.querySelector<HTMLElement>('[part~="content"]')!;
  const set: StyleSetter = (node, name, value) => {
    if (value) node.style.setProperty(name, value);
    else node.style.removeProperty(name);
  };
  applyHostBoxStyles(host, viewport, set);
  applyGutterAndSnapStyles(host, viewport, set);
  applyInsetAndThemeStyles(host, viewport, content, set);
}


/** Executes applyTheme for WarScrollArea. */
export function applyTheme(host: ScrollAreaHost): void {
  for (const name of host.themed) host.style.removeProperty(name);
  host.themed = [];
  if (host.theme === 'auto') return;
  const colors = themes[host.theme] as Record<string, string>;
  const tokens: Record<string, string> = {
    color: 'var(--war-color-on-surface)',
    background: 'var(--war-color-surface)',
  };
  for (const [key, value] of Object.entries(colors))
    tokens[`--war-color-${key}`] = value;
  for (const [name, value] of Object.entries(tokens)) {
    host.style.setProperty(name, value);
    host.themed.push(name);
  }
}

/** Executes items for WarScrollArea. */
export function items(host: ScrollAreaHost): HTMLElement[] {
  if (host.itemSelector)
    return [...host.querySelectorAll<HTMLElement>(host.itemSelector)];
  let children = [...host.children].filter(
    (node) => !node.slot,
  ) as HTMLElement[];
  // A single wrapper (a list or a row) holds the real items.
  if (children.length === 1)
    children = [...children[0]!.children] as HTMLElement[];
  return children;
}

/** Executes contentChanged for WarScrollArea. */
export function contentChanged(host: ScrollAreaHost): void {
  if ((host.stickToBottom || host.anchor === 'bottom') && host.pinned)
    host.jumpToBottom();
  else if (host.anchorNode?.isConnected && host.anchorTop !== undefined) {
    const viewport = host.viewport;
    if (viewport)
      viewport.scrollTop += host.offsetOf(host.anchorNode) - host.anchorTop;
  }
  host.schedule(true);
}

/** Executes offsetOf for WarScrollArea. */
export function offsetOf(host: ScrollAreaHost, node: Element): number {
  return (
    node.getBoundingClientRect().top -
    (host.viewport?.getBoundingClientRect().top ?? 0)
  );
}

/** Executes jumpToBottom for WarScrollArea. */
export function jumpToBottom(host: ScrollAreaHost): void {
  const viewport = host.viewport;
  if (viewport) viewport.scrollTop = viewport.scrollHeight;
}
