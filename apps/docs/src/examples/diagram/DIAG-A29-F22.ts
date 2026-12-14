import { diagramForcedColorsCheck } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F22',
  title: 'Forced colours check',
  description: 'diagramForcedColorsCheck() finds parts not mapped to system roles.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramForcedColorsCheck({ edge: { stroke: 'system.text' }, focus: { stroke: 'accent' } }));
  },
});
