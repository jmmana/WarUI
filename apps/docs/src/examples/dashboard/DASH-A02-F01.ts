import { createPanelModel, readDeclarativePanels } from '@warlockcode/warui-core';
import type { Example } from '../../lib/examples.js';
import { createPanelView } from '../../lib/panel-demo.js';

const panelsMarkup = `  <war-dashboard-panel panel-id="revenue" title="Revenue" col="0" row="0" width="4" height="2"></war-dashboard-panel>
  <war-dashboard-panel panel-id="orders" title="Orders" col="4" row="0" width="4" height="2"></war-dashboard-panel>
  <!-- Comments and whitespace between panels are ignored. -->
  <war-dashboard-panel panel-id="traffic" title="Traffic" col="8" row="0" width="4" height="1"></war-dashboard-panel>
  <war-dashboard-panel panel-id="alerts" title="Alerts" col="8" row="1" width="4" height="1"></war-dashboard-panel>`;

const source = `<war-dashboard-layout columns="12" rowHeight="60" aria-label="Operations">
${panelsMarkup}
</war-dashboard-layout>`;

export default {
  featureId: 'DASH-A02-F01',
  title: 'Declarative panel definition in markup',
  description:
    'A 12-column dashboard with four panels declared as child elements: Revenue, Orders, Traffic and Alerts.',
  expectedBehavior:
    'Panels render at their declared column and row. Changing columns or rowHeight rescales the geometry proportionally and keeps panel identity. The grid overlay shows cell boundaries.',
  status: 'experimental',
  controls: [
    {
      name: 'columns',
      label: 'Columns',
      type: 'select',
      default: '12',
      options: [6, 12, 24].map((n) => ({ value: String(n), label: String(n) })),
    },
    {
      name: 'rowHeight',
      label: 'Row height',
      type: 'select',
      default: '60',
      options: [40, 60, 80].map((n) => ({ value: String(n), label: `${n}px` })),
    },
    { name: 'showGrid', label: 'Show grid overlay', type: 'checkbox', default: true },
  ],
  api: [
    { kind: 'Element', name: '<war-dashboard-layout>', description: 'Container. Has role region and an accessible name.' },
    { kind: 'Element', name: '<war-dashboard-panel>', description: 'One panel. Renders with role group labelled by its header title.' },
    { kind: 'Attribute', name: 'panel-id', type: 'string', description: 'Unique id. Missing or empty ids are generated with a warning.' },
    { kind: 'Attribute', name: 'col', type: 'integer', description: 'Start column. Default 0; negative values become 0.' },
    { kind: 'Attribute', name: 'row', type: 'integer', description: 'Start row. Default 0; negative values become 0.' },
    { kind: 'Attribute', name: 'width', type: 'integer', description: 'Columns covered. Default 1; clamped to the column count.' },
    { kind: 'Attribute', name: 'height', type: 'integer', description: 'Rows covered. Default 1.' },
    { kind: 'Option', name: 'columns', type: 'number', description: 'Column count of the grid.' },
    { kind: 'Option', name: 'rowHeight', type: 'number', description: 'Row height in pixels.' },
  ],
  sources: {
    html: source,
    react: source,
    angular: source,
    vue: source,
    blazor: source,
  },
  render(target, values) {
    const doc = target.ownerDocument;
    const layout = doc.createElement('war-dashboard-layout');
    layout.innerHTML = panelsMarkup;
    const model = createPanelModel({ columns: 12 });
    model.setPanels(readDeclarativePanels(layout));
    const view = createPanelView(doc);
    view.update(model.getPanels(), {
      designColumns: 12,
      columns: Number(values.columns),
      rowHeight: Number(values.rowHeight),
      showGrid: values.showGrid === true,
      label: 'Operations',
    });
    target.append(view.element);
  },
} satisfies Example;