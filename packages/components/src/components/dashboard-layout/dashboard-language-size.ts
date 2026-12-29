/** The size of a panel while it is resized, in the digits of the locale. */
import { itemPixelRect } from '@warlockcode/warui-core/dashboard/grid-geometry';
import {
  formatDashboardNumber,
  type DashboardFormatOptions,
} from './dashboard-language-format.js';
import type { DashboardLanguageView } from './dashboard-language-panels.js';
import type { WarDashboardLayoutHost } from './dashboard-layout-host.js';

type Cells = { x: number; y: number; w: number; h: number };

const KEYS = {
  cells: 'dashSizeCells',
  px: 'dashSizePx',
  percent: 'dashSizePercent',
} as const;

const getHost = (view: DashboardLanguageView) =>
  view.host as unknown as WarDashboardLayoutHost & { language: string };

function getUnit(view: DashboardLanguageView): keyof typeof KEYS {
  const { sizeIndicator } = view.options;
  return (typeof sizeIndicator === 'object' && sizeIndicator.unit) || 'cells';
}

/** "4 × 3", "640 × 320 px" or percents, in the order the catalog asks. */
export function formatSize(
  view: DashboardLanguageView,
  cells: Cells,
  format: DashboardFormatOptions,
): string {
  const { view: shown, language } = getHost(view);
  const unit = getUnit(view);
  const rows = Math.max(
    cells.y + cells.h,
    ...shown.items.map((p) => p.y + p.h),
  );
  const rect = itemPixelRect(shown.geometry, cells);
  const [w, h] = {
    cells: [cells.w, cells.h],
    px: [Math.round(rect.width), Math.round(rect.height)],
    percent: [cells.w / shown.columns, cells.h / rows],
  }[unit] as [number, number];
  const numberFormatOptions = {
    ...(unit === 'percent'
      ? { style: 'percent' as const, maximumFractionDigits: 1 }
      : {}),
    ...view.options.numberFormatOptions,
  };
  const getNumber = (value: number) =>
    formatDashboardNumber(value, language, { ...format, numberFormatOptions });
  return view.formatText(KEYS[unit], { w: getNumber(w), h: getNumber(h) });
}

/** Puts the mark on the panel being resized and takes it away afterwards. */
export function syncSizeMark(
  view: DashboardLanguageView,
  format: DashboardFormatOptions,
): void {
  const { drag } = getHost(view);
  const root = view.host.shadowRoot!;
  let mark = root.querySelector('.war-size');
  const tile =
    view.options.sizeIndicator && drag?.mode === 'resize'
      ? getHost(view).tileFor(drag.id)
      : undefined;
  if (!tile) {
    mark?.remove();
    return;
  }
  if (mark?.parentElement !== tile) {
    mark?.remove();
    mark = view.host.ownerDocument.createElement('span');
    mark.className = 'war-size';
    mark.setAttribute('aria-hidden', 'true');
    tile.append(mark);
  }
  const text = formatSize(view, drag!.target, format);
  if (mark.textContent !== text) mark.textContent = text;
}

/** After a resize, says the size once with the same numbers as the mark. */
export function handleResizeEnd(
  view: DashboardLanguageView,
  format: DashboardFormatOptions,
  event: Event,
): void {
  const { id, cancelled } = (
    event as CustomEvent<{ id: string; cancelled: boolean }>
  ).detail;
  const panel = view.host.getPanel(id);
  // In cells, the element's own "resized to" already says the numbers.
  if (!panel || cancelled || !view.options.sizeIndicator) return;
  if (getUnit(view) === 'cells') return;
  (view.host as unknown as { speak(message: string): void }).speak(
    view.formatText('dashSizeSet', {
      title: panel.title ?? id,
      size: formatSize(view, panel, format),
    }),
  );
}
