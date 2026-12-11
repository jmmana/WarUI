import { diagramIcons, diagramIconLayout } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A02-F11',
  title: 'Icon shapes',
  description: 'Icons come from a local registry (diagramIcons.register); nothing is fetched.',
  expectedBehavior: 'Register an icon and read its placement; an unknown icon name reports no svg.',
  controls: [{ name: 'size', label: 'Icon size', type: 'number', default: 24, min: 8, max: 56 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    const out = addReadout(target);
    diagramIcons.register('server', '<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="6"/><rect x="3" y="14" width="18" height="6"/></svg>');
    const l = diagramIconLayout({ width: 130, height: 56 }, { name: 'server', size: Number(values.size) });
    const missing = diagramIconLayout({ width: 130, height: 56 }, { name: 'nope' });
    out.textContent = `server at ${l.rect.x},${l.rect.y} (${l.rect.width}px, svg ${l.svg ? 'found' : 'missing'}); nope svg ${missing.svg ? 'found' : 'missing'}`;
  },
});
