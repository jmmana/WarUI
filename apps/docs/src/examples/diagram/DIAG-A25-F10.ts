import { diagramLabelTokens } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F10',
  title: 'Label tokens',
  description: 'diagramLabelTokens() gives each label kind its own tokens and halo.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['node', 'link', 'port', 'badge'] as const).map((k) => diagramLabelTokens(k, true)));
  },
});
