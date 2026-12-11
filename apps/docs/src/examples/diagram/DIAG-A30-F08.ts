import { diagramDecodeState, diagramEncodeState } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F08',
  title: 'Shareable playground',
  description: 'diagramEncodeState() and diagramDecodeState() keep the full state in the URL.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const f = diagramEncodeState({ code: 'zoom = 2', model: { nodes: [] } }); return { length: f.length, back: diagramDecodeState(f) }; })());
  },
});
