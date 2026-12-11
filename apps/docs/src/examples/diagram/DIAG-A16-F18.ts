import { diagramNotationMarker } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A16-F18',
  title: 'Alternate notations',
  description: 'diagramNotationMarker() gives cardinality markers per notation.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['crows-foot', 'chen', 'min-max'].map((n) => diagramNotationMarker(n, 'zero-many')));
  },
});
