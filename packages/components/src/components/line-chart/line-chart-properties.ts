import { jsonConverter, sizeConverter } from './line-chart-constants.js';

/** Reactive property table of war-line-chart. */
export const LINE_CHART_PROPERTIES = {
  data: { attribute: false },
  series: { converter: jsonConverter },
  categoryKey: { attribute: 'category-key' },
  valueKey: { attribute: 'value-key' },
  xField: { attribute: 'x-field' },
  yField: { attribute: 'y-field' },
  missing: {},
  curve: {},
  markers: { converter: jsonConverter },
  palette: { reflect: true },
  colorAssignment: { attribute: 'color-assignment' },
  animation: {
    converter: {
      fromAttribute: (v: string | null) =>
        v === 'false' || v === 'off' ? false : v === null ? undefined : true,
    },
  },
  dataOptions: { attribute: false },
  y2Axis: { attribute: false },
  hiddenIds: { state: true },
  emphasized: { state: true },
  selectedKeys: { state: true },
  keySeries: { state: true },
  announcement: { state: true },
  source: { attribute: false },
  dataVersion: { attribute: false },
  sourceState: { state: true },
  xAxis: { attribute: 'x-axis', converter: jsonConverter },
  yAxis: { attribute: 'y-axis', converter: jsonConverter },
  tooltip: { converter: jsonConverter },
  legend: {
    converter: {
      fromAttribute: (v: string | null) =>
        v === 'false' ? false : v === null ? undefined : true,
    },
  },
  width: { converter: sizeConverter },
  height: { converter: sizeConverter },
  autoResize: { attribute: 'auto-resize', type: Boolean },
  theme: { reflect: true },
  label: {},
  accessibility: { converter: jsonConverter },
  locale: {},
  measured: { state: true },
  active: { state: true },
};
