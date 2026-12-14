import { diagramNonColorCue } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F20',
  title: 'Not by colour alone',
  description: 'diagramNonColorCue() adds dash, icon and pattern cues.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['selected', 'error', 'warning', 'disabled', 'ok'] as const).map((s) => [s, diagramNonColorCue(s)]));
  },
});
