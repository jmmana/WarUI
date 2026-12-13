import { DiagramTypeRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F08',
  title: 'Class diagram',
  description: 'Class, interface, enum and abstract shapes with notations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramTypeRegistry().get('class')!; return { shapes: t.shapes.map((s) => s.id), edges: t.edgeKinds, notations: t.notations }; })());
  },
});
