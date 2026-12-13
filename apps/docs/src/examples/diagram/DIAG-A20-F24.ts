import { diagramFrameworkEventName } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F24',
  title: 'Framework event names',
  description: 'diagramFrameworkEventName() maps events to each framework\'s style.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['react', 'angular', 'vue', 'web'] as const).map((f) => diagramFrameworkEventName('selectionChanged', f)));
  },
});
