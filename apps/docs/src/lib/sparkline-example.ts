import type { WarSparkline } from '@warlockcode/warui';
import { defineViz } from './viz-example.js';

export { check, choice } from './viz-example.js';

export const sample = [12, 18, 14, 22, 19, 27, 24, 31, 28, 35];
export const mixed = [4, -2, 5, 3, -4, 6, -1, 2, 7, -3];

export const spark = defineViz<WarSparkline>({
  tag: 'war-sparkline',
  name: 'WarSparkline',
  blazorJson: [
    'data',
    'values',
    'series',
    'type',
    'categories',
    'nullHandling',
    'min',
    'max',
    'domain',
    'baseline',
    'baselineValue',
    'window',
    'downsampleMethod',
    'emptyTemplate',
    'strokeWidth',
    'barWidth',
    'barGap',
    'threshold',
    'curve',
    'interpolation',
    'target',
    'comparative',
    'endMarker',
    'markers',
    'markerShape',
    'thresholds',
    'verticalMarkers',
    'xMarkers',
    'bands',
    'spotColors',
    'rules',
    'tooltipFormat',
    'renderLabel',
    'tooltipBoundary',
    'summaryFn',
    'announceFormat',
    'dashSet',
    'markerShapes',
    'sonifyRange',
    'theme',
    'density',
    'lineJoin',
    'lineCap',
    'messages',
    'valueFormat',
    'dateFormat',
    'labelDir',
    'trendSymbols',
    'symbolSet',
    'dataSource',
    'valueGetter',
    'freezeTime',
  ],
  events: [
    'war-point-click',
    'war-background-click',
    'war-data-error',
    'war-theme-change',
  ],
  load: () => import('@warlockcode/warui/components/sparkline/war-sparkline'),
  defaults: { data: sample, size: 'lg' },
});

export const part = (element: WarSparkline, name: string) => [
  ...element.shadowRoot!.querySelectorAll<HTMLElement>(`[part~="${name}"]`),
];

/** Re-reads `value()` after every render of the elements and shows it. */
export function mirror(
  elements: readonly HTMLElement[],
  output: HTMLElement,
  value: () => unknown,
  events: readonly string[] = [],
): () => void {
  const refresh = () => {
    output.textContent = String(value());
  };
  for (const element of elements)
    for (const name of events) element.addEventListener(name, refresh);
  void (elements[0] as WarSparkline | undefined)?.whenIdle().then(refresh);
  return refresh;
}
