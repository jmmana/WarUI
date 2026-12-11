import { layoutFacets, serializeLayout, stringifyDashboardLayout as stringifyLayout, type LayoutFacet } from '@warlockcode/warui-core';
import { dashboardExample, lines, pre, toggle } from '../../lib/dashboard-demo.js';

const items = [
  { id: 'a', x: 0, y: 0, w: 4, h: 2, z: 2, label: 'Revenue', static: true },
  { id: 'b', x: 4, y: 0, w: 4, h: 2, z: 1, label: 'Orders' },
];

export default dashboardExample({
  featureId: 'DASH-A06-F12',
  title: 'Selective serialization: include and exclude fields',
  description: 'Facets of a panel record can be left out of the persisted document.',
  expectedBehavior: 'Excluded facets are absent from the output (not null). Geometry cannot be excluded and produces a warning. On restore absent facets use defaults.',
  controls: [toggle('z', 'Exclude z'), toggle('label', 'Exclude label'), toggle('static', 'Exclude static'), toggle('geometry', 'Exclude geometry (refused)')],
  api: [{ kind: 'Option', name: 'exclude', type: `(${layoutFacets.map((f) => `'${f}'`).join(' | ')})[]`, description: 'Facets to omit.' }],
  code: `serializeLayout(items, { exclude: ['z', 'label'] });`,
  render(target, v, doc) {
    const exclude = layoutFacets.filter((f: LayoutFacet) => v[f]);
    const r = serializeLayout(items, { exclude });
    target.append(pre(doc, 'Document', stringifyLayout(r.document, true)), lines(doc, 'Warnings', r.warnings.length ? r.warnings : ['none']));
  },
});
