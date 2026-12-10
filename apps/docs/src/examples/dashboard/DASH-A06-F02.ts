import { restoreLayout, stringifyDashboardLayout as stringifyLayout, serializeLayout } from '@warlockcode/warui-core';
import { dashboardExample, docItems, geometryMap, miniGeometry, statusLine } from '../../lib/dashboard-demo.js';

const sample = stringifyLayout(serializeLayout(docItems).document);

export default dashboardExample({
  featureId: 'DASH-A06-F02',
  title: 'Restore layout from JSON',
  description: 'A JSON document is parsed, validated and applied; invalid input never changes the dashboard.',
  expectedBehavior: 'Valid JSON replaces the panel geometry and ids keep their identity (their content state is preserved). Invalid JSON is reported and the previous layout stays.',
  controls: [{ name: 'json', label: 'Layout JSON', type: 'text', default: sample }],
  api: [{ kind: 'Function', name: 'restoreLayout', type: '(json, options) => { panels, source, errors }', description: 'Parse, validate and apply.' }, { kind: 'Event', name: 'layoutApplied', type: '{ source }', description: 'Fires after a restore.' }],
  code: `const r = restoreLayout(json, { fallback: 'default', defaultPanels });
if (r.source === 'document') dashboard.setLayout(r.panels);`,
  render(target, v, doc) {
    const r = restoreLayout(String(v.json), { defaultPanels: [...docItems] });
    target.append(
      statusLine(doc, r.source === 'document' ? 'layoutApplied: document' : `Not applied (${r.errors.length} errors), default kept`),
      geometryMap(doc, miniGeometry(), r.panels ?? [], 'Dashboard'),
    );
  },
});
