import { features, type ResponsiveHost } from './features.js';
import type { WarColorPickerDisplayMode } from './types.js';

function watchSize(h: ResponsiveHost): void {
  const RO =
    (h as unknown as { resizeObserverImpl?: typeof ResizeObserver })
      .resizeObserverImpl ??
    (typeof ResizeObserver === 'undefined' ? undefined : ResizeObserver);
  if (!h.responsive || !RO) {
    h.resizeObserver?.disconnect();
    h.resizeObserver = undefined;
    return;
  }
  if (h.resizeObserver) return;
  h.resizeObserver = new RO(() => {
    if (h.resizeFrame) return;
    h.resizeFrame = (
      h.ownerDocument.defaultView ?? window
    ).requestAnimationFrame(() => {
      h.resizeFrame = 0;
      const rect = h.getBoundingClientRect();
      const density =
        rect.width > 0 && rect.width < 200 ? 'compact' : 'default';
      const key = `${Math.round(rect.width)}x${Math.round(rect.height)}`;
      if (density !== h.density) {
        h.density = density;
        h.requestUpdate();
      }
      if (key === h.lastSize) return;
      h.lastSize = key;
      h.event('pickerResize', {
        width: rect.width,
        height: rect.height,
        density,
      });
    });
  });
  h.resizeObserver.observe(h);
}
const MODES: readonly string[] = [
  'inline',
  'popover',
  'dropdown',
  'modal',
  'bottom-sheet',
];
function applyAdaptive(h: ResponsiveHost): void {
  for (const list of h.adaptiveLists)
    list.removeEventListener('change', h.reevaluate);
  h.adaptiveLists = [];
  const rules = h.adaptiveRules;
  if (!rules) {
    if (h.adaptiveBase) h.displayMode = h.adaptiveBase;
    h.adaptiveBase = undefined;
    return;
  }
  h.adaptiveBase ??= h.displayMode;
  const entries = Object.entries(rules);
  const valid =
    entries.length > 0 && entries.every(([, mode]) => MODES.includes(mode));
  if (!valid) {
    h.warn('Invalid adaptiveRules; using the default display mode.');
    setMode(h, h.adaptiveBase, 'default');
    return;
  }
  const win = h.ownerDocument.defaultView;
  let next = rules['default'] ?? h.adaptiveBase;
  let rule = 'default';
  for (const [query, mode] of entries) {
    if (query === 'default') continue;
    const list = win?.matchMedia?.(
      query.startsWith('(') ? query : `(${query})`,
    );
    if (!list) continue;
    list.addEventListener('change', h.reevaluate);
    h.adaptiveLists.push(list);
    if (rule === 'default' && list.matches) {
      next = mode;
      rule = query;
    }
  }
  setMode(h, next, rule);
}
function setMode(
  h: ResponsiveHost,
  next: WarColorPickerDisplayMode,
  rule: string,
): void {
  if (next === h.displayMode) return;
  const previous = h.displayMode;
  h.displayMode = next;
  h.event('displayModeChange', { previous, next, rule });
  h.requestUpdate();
}

features.responsive = { watchSize, applyAdaptive };
