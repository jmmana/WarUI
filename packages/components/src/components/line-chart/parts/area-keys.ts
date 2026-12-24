/** The legend sub-entries of `series[].intervals`: a checkbox per level. */
import type { ResolvedSeries } from '../line-chart-core-types.js';
import type { LineBand } from '../features/line-chart-area.js';
import type { LineChartHost } from '../line-chart-host.js';

const hidden = new WeakMap<object, Set<string>>();
const built = new WeakMap<Element, string>();

/** Whether the user unticked this level. */
export function isLevelHidden(
  chart: object,
  id: string,
  label: string | undefined,
): boolean {
  return Boolean(label && hidden.get(chart)?.has(`${id} ${label}`));
}

/** One checkbox with its swatch and label. */
function createKey(
  chart: LineChartHost,
  s: ResolvedSeries,
  level: LineBand,
): HTMLLIElement {
  const doc = chart.shadowRoot!.ownerDocument;
  const key = doc.createElement('li');
  const label = doc.createElement('label');
  const box = doc.createElement('input');
  box.type = 'checkbox';
  box.checked = !isLevelHidden(chart, s.id, level.label);
  box.addEventListener('change', () => {
    const all = hidden.get(chart) ?? new Set<string>();
    hidden.set(chart, all);
    const name = `${s.id} ${level.label}`;
    if (box.checked) all.delete(name);
    else all.add(name);
    chart.requestUpdate('linePart', 0);
  });
  const swatch = doc.createElement('span');
  swatch.setAttribute('aria-hidden', 'true');
  swatch.setAttribute(
    'style',
    `display:inline-block;width:12px;height:10px;margin-inline-end:4px;background:${level.color ?? s.color};opacity:${level.opacity ?? 0.15}`,
  );
  label.append(box, swatch, level.label!);
  key.append(label);
  return key;
}

/** After each render: the list of levels under the item of its series. */
export function renderIntervalKeys(chart: LineChartHost): void {
  const root = chart.shadowRoot!;
  for (const item of root.querySelectorAll('.legend li[data-series]')) {
    const id = item.getAttribute('data-series');
    const s = chart.resolved.series.find((x) => x.id === id);
    const levels = s?.bands.filter((band) => band.label) ?? [];
    let list = item.querySelector('.interval-keys');
    if (!levels.length || !s!.visible) {
      list?.remove();
      continue;
    }
    if (!list) {
      list = root.ownerDocument.createElement('ul');
      list.className = 'interval-keys';
      list.setAttribute('part', 'interval-keys');
      list.setAttribute(
        'style',
        'list-style:none;margin:0;padding:0 0 0 1.5em;font-size:0.85em',
      );
      item.append(list);
    }
    // Rebuilt only when the levels change, so a focused checkbox stays.
    const shape = JSON.stringify(levels.map((l) => [l.label, l.opacity]));
    if (built.get(list) === shape) continue;
    built.set(list, shape);
    list.replaceChildren(...levels.map((l) => createKey(chart, s!, l)));
  }
}
