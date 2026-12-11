import { diagramForcedColors } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F19',
  title: 'Forced colours',
  description: 'diagramForcedColors() remaps to system roles.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{ forcedColors: true }, { forcedColors: false, contrast: 'more' as const }, { forcedColors: false }].map((m) => diagramForcedColors(m)));
  },
});
