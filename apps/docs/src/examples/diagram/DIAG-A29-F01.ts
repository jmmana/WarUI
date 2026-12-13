import { diagramTestId } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F01',
  title: 'Stable test ids',
  description: 'diagramTestId() derives a test id from the model id.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['node', 'edge', 'port', 'label', 'group'] as const).map((k) => diagramTestId(k, 'a1')));
  },
});
