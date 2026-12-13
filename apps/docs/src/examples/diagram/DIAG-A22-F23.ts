import { diagramStatusVisual } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F23',
  title: 'Status animations',
  description: 'diagramStatusVisual() maps a status to a token and animated treatment.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['ok', 'warning', 'error', 'busy'] as const).map((s) => diagramStatusVisual(s, 250)));
  },
});
