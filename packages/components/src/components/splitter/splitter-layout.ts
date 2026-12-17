import { resolveSizes, toPixels, type WarSplitterLimits } from './splitter-model.js';
import type { WarSplitterCause, WarSplitterLayout, WarSplitterState, WarSplitterBreakpoint, Info } from './splitter-types.js';
import type { SplitterHost } from './splitter-host.js';
import type { WarSplitter } from './war-splitter.js';

/** Executes collect for WarSplitter. */
export function collect(host: SplitterHost): void {
  if (host.panes.length) {
    let data = host.panes;
    data = host.adapt(host.panes, data);
    host.items = data.map((pane, key) => ({
      key,
      element: null,
      data: pane,
    }));
  } else {
    const children = Array.from(host.children).filter(
      (child): child is HTMLElement =>
        child instanceof HTMLElement &&
        !['empty', 'grip'].includes(child.slot),
    );
    host.items = children.map((element, key) => {
      const d = element.dataset;
      const slot = `pane-${key}`;
      if (element.slot !== slot) element.slot = slot;
      return {
        key,
        element,
        data: {
          id: element.id,
          title: d.title,
          size: d.size,
          min: d.min,
          max: d.max,
          collapsible: d.collapsible !== undefined,
          fixed: d.fixed !== undefined,
          closable: d.closable !== undefined,
          priority: d.priority ? Number(d.priority) : undefined,
        },
      };
    });
  }
  if (
    host.order.length !== host.items.length ||
    host.order.some((key) => key >= host.items.length)
  ) {
    // Chosen sizes describe another set of panes.
    if (host.order.length) host.sizes = [...host.defaultSizes];
    host.order = host.items.map((item) => item.key);
  }
}

/** Computes ordered for WarSplitter. */
export function ordered(host: SplitterHost): Info[] {
  return host.order.map((key) => host.items[key]!).filter(Boolean);
}

/** Computes shown for WarSplitter. */
export function shown(host: SplitterHost): Info[] {
  const rule = host.rule;
  return host.ordered.filter(
    (item) =>
      !host.closed.has(item.key) &&
      !item.element?.hidden &&
      !rule.hide?.includes(item.key) &&
      !(host.drawer && item.key === 0) &&
      (host.maximized < 0 || host.maximized === item.key),
  );
}

/** Computes rule for WarSplitter. */
export function rule(host: SplitterHost): WarSplitterBreakpoint {
  const width = host.extent.width;
  const out: WarSplitterBreakpoint = {};
  const keys = Object.keys(host.breakpoints ?? {})
    .map(Number)
    .filter((key) => key <= width)
    .sort((a, b) => a - b);
  for (const key of keys) Object.assign(out, host.breakpoints![String(key)]);
  return out;
}

/** Computes drawer for WarSplitter. */
export function drawer(host: SplitterHost): boolean {
  return (
    host.drawerBelow > 0 &&
    host.extent.width > 0 &&
    host.extent.width < host.drawerBelow
  );
}

/** Computes currentOrientation for WarSplitter. */
export function currentOrientation(host: SplitterHost): 'horizontal' | 'vertical' {
  const { width, height } = host.extent;
  if (host.stackBelow && width && width < host.stackBelow) return 'vertical';
  const rule = host.rule.orientation;
  if (rule) return rule;
  if (host.orientation === 'auto')
    return width && width < height ? 'vertical' : 'horizontal';
  return host.orientation;
}

/** Computes total for WarSplitter. */
export function total(host: SplitterHost): number {
  const size =
    host.currentOrientation === 'vertical'
      ? host.extent.height
      : host.extent.width;
  const base = size || 600;
  const divider = host.dividerSize;
  return Math.max(0, base - divider * Math.max(0, host.shown.length - 1));
}

/** Computes dividerSize for WarSplitter. */
export function dividerSize(host: SplitterHost): number {
  const view = host.ownerDocument.defaultView;
  const value = view?.getComputedStyle?.(host).getPropertyValue('--_divider');
  return toPixels(value?.trim(), 0) ?? 6;
}

/** Computes rem for WarSplitter. */
export function rem(host: SplitterHost): number {
  const view = host.ownerDocument.defaultView;
  const size = Number.parseFloat(
    view?.getComputedStyle?.(host).fontSize ?? '',
  );
  return (size || 16) * (host.fontScale ?? 1);
}

/** Executes limitsFor for WarSplitter. */
export function limitsFor(host: SplitterHost, list: Info[]): WarSplitterLimits[] {
  const total = host.total;
  const rem = host.rem;
  return list.map((item) => {
    if (host.collapsed.has(item.key) || host.auto.has(item.key))
      return { min: 0, max: 0, fixed: true };
    let min = toPixels(item.data.min, total, rem) ?? 0;
    if (item.data.min === 'content' && item.element) {
      const vertical = host.currentOrientation === 'vertical';
      const { style } = item.element;
      const property = vertical ? 'height' : 'width';
      const before = style[property];
      style[property] = 'max-content';
      min = item.element.getBoundingClientRect()[property] + 16;
      style[property] = before;
    }
    return {
      min,
      max: toPixels(item.data.max, total, rem) ?? total,
      fixed: Boolean(item.data.fixed),
    };
  });
}

/** Executes specs for WarSplitter. */
export function specs(host: SplitterHost, list: Info[]): (string | undefined)[] {
  return list.map((item) => {
    if (host.collapsed.has(item.key) || host.auto.has(item.key)) return '0px';
    return host.sizes[item.key] || item.data.size;
  });
}

/** Executes compute for WarSplitter. */
export function compute(host: SplitterHost): void {
  const list = host.shown;
  const limits = host.limitsFor(list);
  host.pixels =
    host.maximized >= 0
      ? [host.total]
      : resolveSizes(host.specs(list), limits, host.total, host.rem);
}

/** Computes paneCount for WarSplitter. */
export function paneCount(host: SplitterHost): number {
  return host.items.length;
}

/** Executes getLayout for WarSplitter. */
export function getLayout(host: SplitterHost): WarSplitterLayout {
  return {
    sizes: [...host.sizes],
    collapsed: [...host.collapsed],
    hidden: [...host.closed],
    order: [...host.order],
  };
}

/** Executes getState for WarSplitter. */
export function getState(host: SplitterHost): WarSplitterState {
  const total = host.total || 1;
  return {
    orientation: host.currentOrientation,
    pixels: host.pixels.map((value) => Math.round(value)),
    percent: host.pixels.map(
      (value) => Math.round((value / total) * 1000) / 10,
    ),
    collapsed: [...host.collapsed, ...host.auto],
    hidden: [...host.closed],
    order: [...host.order],
    maximized: host.maximized,
    dragging: host.drag !== null,
  };
}

/** Executes setLayout for WarSplitter. */
export function setLayout(host: SplitterHost, layout: Partial<WarSplitterLayout>, cause: WarSplitterCause = 'api',): boolean {
  const next = { ...host.getLayout(), ...layout };
  if (!host.send('layout-change', { layout: next, cause }, true))
    return false;
  if (host.controlled && cause !== 'api') return false;
  host.write(next);
  host.persist();
  host.share(cause);
  return true;
}

/** Executes write for WarSplitter. */
export function write(host: SplitterHost, layout: WarSplitterLayout): void {
  host.sizes = [...layout.sizes];
  host.collapsed.clear();
  for (const key of layout.collapsed) host.collapsed.add(key);
  host.closed.clear();
  for (const key of layout.hidden) host.closed.add(key);
  host.order = [...layout.order];
  host.requestUpdate();
}

/** Executes setSizes for WarSplitter. */
export function setSizes(host: SplitterHost, sizes: string[], cause: WarSplitterCause = 'api'): boolean {
  host.checkpoint();
  return host.setLayout({ sizes }, cause);
}

/** Executes resizePane for WarSplitter. */
export function resizePane(host: SplitterHost, key: number, size: string): boolean {
  const sizes = host.items.map(
    (item) => host.sizes[item.key] ?? item.data.size ?? '',
  );
  sizes[key] = size;
  return host.setSizes(sizes);
}

/** Executes reset for WarSplitter. */
export function reset(host: SplitterHost): void {
  host.checkpoint();
  host.maximized = -1;
  host.auto.clear();
  host.setLayout({
    sizes: [...host.defaultSizes],
    collapsed: [],
    hidden: [],
    order: host.items.map((item) => item.key),
  });
}

/** Executes equalize for WarSplitter. */
export function equalize(host: SplitterHost): void {
  host.setSizes(host.items.map(() => '1fr'));
}

/** Executes applyPreset for WarSplitter. */
export function applyPreset(host: SplitterHost, name: string): boolean {
  const preset = host.presets.find((candidate) => candidate.name === name);
  if (!preset) return false;
  host.checkpoint();
  host.remember(name);
  return host.setLayout({
    sizes: preset.sizes,
    collapsed: preset.collapsed ?? [],
  });
}
