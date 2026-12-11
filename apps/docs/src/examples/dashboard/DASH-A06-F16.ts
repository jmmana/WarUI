import { currentLayoutVersion, migrateLayout, type Migration } from '@warlockcode/warui-core';
import { dashboardExample, lines, sel } from '../../lib/dashboard-demo.js';

const up: Migration = { from: 1, up: (d) => ({ ...d, panels: d.panels.map((p) => ({ ...p, w: p.w * 2 })) }) };

export default dashboardExample({
  featureId: 'DASH-A06-F16',
  title: 'Versioned layout schema',
  description: `Documents carry a version (current ${currentLayoutVersion}); older ones are upgraded and newer ones are not applied by default.`,
  expectedBehavior: 'Documents without a version are treated as version 1. A newer version reports future-version and the default layout is kept to avoid data loss.',
  controls: [sel('version', 'Stored version', ['none', '1', '2', '3'], '1')],
  api: [{ kind: 'Field', name: 'version', type: 'number', description: 'Schema version of the document.' }, { kind: 'Event', name: 'versionMismatch', type: '{ from, to }', description: 'Fires when versions differ.' }],
  code: `migrateLayout(doc, [step1to2], { target: 2 });`,
  render(target, v, doc) {
    const version = v.version === 'none' ? undefined : Number(v.version);
    const input = { version: version as number, panels: [{ id: 'a', x: 0, y: 0, w: 3, h: 1 }] };
    const r = migrateLayout(input, [up]);
    target.append(lines(doc, 'Result', [`from ${version ?? '1 (default)'} to ${currentLayoutVersion}`, r.error ? `Not applied: ${r.error.code}` : `Applied, w = ${r.document.panels[0]?.w}`]));
  },
});
