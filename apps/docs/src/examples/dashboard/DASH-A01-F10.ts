import { computeGeometry } from '@warlockcode/warui-core';
import { dashboardExample, geometryMap, lines, num, sampleItems, sel } from '../../lib/dashboard-demo.js';

export default dashboardExample({
  featureId: 'DASH-A01-F10',
  title: 'Row height modes: fixed vs proportional',
  description: 'rowHeight can be fixed pixels or a ratio of the column width, which keeps cells the same shape on resize.',
  expectedBehavior: 'In ratio mode rowHeight = column width x rowRatio and follows the container width. Fixed mode ignores rowRatio.',
  controls: [sel('mode', 'rowHeightMode', ['ratio', 'fixed']), num('ratio', 'rowRatio x 100', 100, 25, 300), num('width', 'Container width (px)', 800, 300, 960)],
  api: [
    { kind: 'Option', name: 'rowHeightMode', type: "'fixed' | 'ratio'", description: 'How rowHeight is derived.' },
    { kind: 'Option', name: 'rowRatio', type: 'number', description: 'Row height as a multiple of column width.' },
  ],
  code: `computeGeometry({ width, columns: 12, gap: 8, rowHeightMode: 'ratio', rowRatio: 1 });`,
  render(target, v, doc) {
    const g = computeGeometry({ width: Number(v.width), columns: 12, gap: 8, rowHeightMode: v.mode === 'fixed' ? 'fixed' : 'ratio', rowRatio: Number(v.ratio) / 100, rowHeight: 60 });
    target.append(
      geometryMap(doc, g, sampleItems, `Row height ${g.rowHeight.toFixed(1)}px`),
      lines(doc, 'Metrics', [`Column width: ${g.columnWidths[0]?.toFixed(1)}px`, `Row height: ${g.rowHeight.toFixed(1)}px`]),
    );
  },
});
