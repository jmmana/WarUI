import { diagramApplyPatches, diagramChangePatches } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F13',
  title: 'Change patches',
  description: 'diagramChangePatches() emits patches instead of mutating the source.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramChangePatches([{ id: 'a', text: 'x' }, { id: 'b' }], [{ id: 'a', text: 'z' }, { id: 'c' }]));
  },
});
