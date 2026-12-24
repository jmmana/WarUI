/** The look of one painted connector, from the same variables as the drawn. */
import type { ShownLink } from './gantt-link-view.js';
import type { WarGanttChart } from './war-gantt-chart.js';

export interface Brush {
  color: string;
  width: number;
  dash: number[];
  alpha: number;
}

export interface PaintState {
  isCritical: boolean;
  isSelected: boolean;
  isWarning: boolean;
  mark: string | undefined;
  isDimmed: boolean;
}

/**
 * A colour as the canvas can take it: it ignores what it cannot parse, such as
 * `light-dark()`, so the browser resolves the value first, as it does for SVG.
 */
function resolveColor(canvas: HTMLElement, value: string): string {
  canvas.style.color = value;
  const view = canvas.ownerDocument.defaultView!;
  const found = view.getComputedStyle(canvas).color;
  canvas.style.color = '';
  return found || value;
}

/** Reads the colours once for a whole drawing; system ones when forced. */
export function createPalette(host: WarGanttChart, canvas: HTMLElement) {
  const view = host.ownerDocument.defaultView!;
  const style = view.getComputedStyle(canvas);
  const isForced = !!view.matchMedia?.('(forced-colors: active)').matches;
  const read = (name: string, fallback: string) =>
    style.getPropertyValue(name).trim() || fallback;
  const text = read('--war-color-on-surface', 'CanvasText');
  const link = read('--war-gantt-link-color', text);
  // A system colour goes to the canvas as it is: browsers force `color` itself.
  const pick = (value: string, forced = 'CanvasText') =>
    isForced ? forced : resolveColor(canvas, value);
  const getTypeColor = (type: string) =>
    pick(read(`--war-gantt-link-${type}-color`, link));
  const types = {
    FS: getTypeColor('fs'),
    SS: getTypeColor('ss'),
    FF: getTypeColor('ff'),
    SF: getTypeColor('sf'),
  };
  return {
    text: pick(text),
    surface: pick(read('--war-color-surface', 'Canvas'), 'Canvas'),
    primary: pick(read('--war-color-primary', link), 'Highlight'),
    success: pick(read('--war-color-success', link)),
    danger: pick(read('--war-color-danger', link)),
    critical: pick(
      read('--war-gantt-critical-color', read('--war-color-danger', link)),
    ),
    width: Number.parseFloat(read('--war-gantt-link-width', '1.5')) || 1.5,
    dash: read('--war-gantt-link-dash', '')
      .split(/[ ,]+/)
      .map(Number.parseFloat)
      .filter((value) => value >= 0),
    byType: (type: ShownLink['link']['type']) => types[type],
  };
}

export type Palette = ReturnType<typeof createPalette>;

/** Selection wins over highlight, highlight over warnings and critical. */
export function getBrush(
  palette: Palette,
  type: ShownLink['link']['type'],
  state: PaintState,
): Brush {
  const base = {
    color: palette.byType(type),
    width: palette.width,
    dash: palette.dash,
    alpha: state.isDimmed && !state.mark ? 0.15 : 0.6,
  };
  const strong = { ...base, width: 3, alpha: 1 };
  if (state.isSelected) return { ...strong, color: palette.primary };
  if (state.mark === 'hl-out')
    return { ...strong, color: palette.success, dash: [8, 3] };
  if (state.mark) return { ...strong, color: palette.primary };
  if (state.isWarning)
    return { ...base, color: palette.danger, dash: [6, 3], alpha: 1 };
  if (state.isCritical)
    return { ...base, color: palette.critical, width: 2.5, alpha: 1 };
  return base;
}
