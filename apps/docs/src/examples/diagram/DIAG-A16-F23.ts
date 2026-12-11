import { DiagramTypeRegistry, diagramLoadTyped, diagramSerializeTyped } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F23',
  title: 'Typed documents',
  description: 'diagramSerializeTyped() and diagramLoadTyped() keep type and schema version.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const r = new DiagramTypeRegistry(); const json = diagramSerializeTyped({ type: 'orgchart', nodes: [], edges: [] }, r); return { json, loaded: diagramLoadTyped(json, r).ok }; })());
  },
});
