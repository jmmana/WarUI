/** A row of zoom controls above or below the plot, built when its options change. */
import type { CSSResult } from 'lit';
import type { LineChartHost } from '../line-chart-host.js';
import { applySheet } from './zoom-sheet.js';

interface Panel {
  key: unknown;
  el: HTMLElement;
}

const panels = new WeakMap<LineChartHost, Map<string, Panel>>();

/** The panel `name` for these options; removed when `options` is off. */
export function getPanel<T extends { enabled?: boolean; position?: string }>(
  chart: LineChartHost,
  name: string,
  options: T | undefined,
  place: 'top' | 'bottom',
  styles: CSSResult,
  create: (options: T) => HTMLElement,
): HTMLElement | undefined {
  const { zoom } = chart;
  const key =
    options && options.enabled !== false && zoom?.enabled !== false
      ? options
      : undefined;
  let all = panels.get(chart);
  if (!all) panels.set(chart, (all = new Map<string, Panel>()));
  let panel = all.get(name);
  if (panel && panel.key !== key) {
    panel.el.remove();
    all.delete(name);
    panel = undefined;
  }
  if (!key) return undefined;
  if (!panel) all.set(name, (panel = { key, el: create(key) }));
  const { el } = panel;
  const frame = chart.renderRoot.querySelector('.frame');
  if (frame && !el.isConnected) {
    if ((key.position ?? place) === 'top') frame.before(el);
    else frame.after(el);
  }
  applySheet(chart, styles);
  return el;
}
