import { DiagramTypeRegistry, diagramTypeDefaultLayout } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F22',
  title: 'Default layout per type',
  description: 'diagramTypeDefaultLayout() picks tree, radial, layered, force or columns.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramTypeRegistry(); return r.ids.map((id) => [id, diagramTypeDefaultLayout(r, id)]); })());
  },
});
