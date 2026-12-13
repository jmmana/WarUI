import { diagramScopedTokens } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A25-F06',
  title: 'Scoped token overrides',
  description: 'diagramScopedTokens() cascades overrides down a subtree only.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramScopedTokens([{ id: 'lane', tokens: { accent: 'warn' } }, { id: 'n', parentId: 'lane' }, { id: 'o' }], { accent: 'base', text: 'ink' }));
  },
});
