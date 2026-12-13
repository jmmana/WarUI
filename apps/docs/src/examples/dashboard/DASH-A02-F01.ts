import { dashboardParsePanelAttrs } from '@warlockcode/warui-core';
import {
  dashboardExample,
  num,
  pre,
  statusLine,
} from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A02-F01',
  title: 'Declarative Panel Definition in Markup',
  description:
    'Panels declared as child elements with col, row, width and height attributes.',
  expectedBehavior:
    'Attributes are parsed to grid coordinates (col and row are 1-based) and rendered at the declared positions without any script configuration.',
  controls: [
    num('col', 'col', 1, 1, 12),
    num('row', 'row', 1, 1, 10),
    num('width', 'width', 4, 1, 12),
    num('height', 'height', 2, 1, 6),
  ],
  api: [
    {
      kind: 'Function',
      name: 'dashboardParsePanelAttrs',
      type: '(attrs) => DashboardPanelDefinition',
      description: 'Converts attribute strings to a definition.',
    },
  ],
  code: `dashboardParsePanelAttrs({ 'panel-id': 'revenue', col: '1', row: '1', width: '4', height: '2' });`,
  render(target, v, doc) {
    const d = dashboardParsePanelAttrs({
      'panel-id': 'revenue',
      col: String(v.col),
      row: String(v.row),
      width: String(v.width),
      height: String(v.height),
    });
    target.append(
      pre(doc, 'Parsed definition', JSON.stringify(d)),
      statusLine(doc, `x ${d.x}, y ${d.y}, ${d.w} x ${d.h}`),
    );
  },
});
