import { diagramHighContrastTokens } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F04',
  title: 'High contrast and forced colours',
  description: 'diagramHighContrastTokens() maps to system roles with non-colour cues.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([{}, { forcedColors: true }, { highContrast: true }].map((o) => diagramHighContrastTokens(o)));
  },
});
