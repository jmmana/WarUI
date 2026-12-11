import { serializeLayout, stringifyDashboardLayout as stringifyLayout } from '@warlockcode/warui-core';
import { dashboardExample, lines, pre, toggle } from '../../lib/dashboard-demo.js';

const items = [{ id: 'counter', x: 0, y: 0, w: 4, h: 2 }, { id: 'chart', x: 4, y: 0, w: 4, h: 2 }, { id: 'notes', x: 8, y: 0, w: 4, h: 2 }];

export default dashboardExample({
  featureId: 'DASH-A06-F13',
  title: 'Panel-level custom state serializers',
  description: 'Panels can contribute their own state to the document; a failing serializer affects only its panel.',
  expectedBehavior: 'State is stored under each panel entry. A serializer that throws or returns a non-JSON value is skipped with a warning while geometry and the other panels are still saved.',
  controls: [toggle('throws', 'Chart serializer throws'), toggle('cyclic', 'Notes returns a cyclic value')],
  api: [{ kind: 'Option', name: 'serializers', type: '{ [panelId]: () => unknown }', description: 'Per-panel state.' }],
  code: `serializeLayout(items, { serializers: { counter: () => ({ count: 7 }) } });`,
  render(target, v, doc) {
    const cyclic: Record<string, unknown> = {};
    cyclic.self = cyclic;
    const r = serializeLayout(items, {
      serializers: {
        counter: () => ({ count: 7 }),
        chart: () => { if (v.throws) throw new Error('boom'); return { zoom: 2 }; },
        notes: () => (v.cyclic ? cyclic : { text: 'hello' }),
      },
    });
    target.append(pre(doc, 'Document', stringifyLayout(r.document, true)), lines(doc, 'Warnings', r.warnings.length ? r.warnings : ['none']));
  },
});
