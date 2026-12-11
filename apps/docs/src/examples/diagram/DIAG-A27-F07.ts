import { diagramEventName, diagramUnwrap } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F07',
  title: 'Vue v-model and unwrap',
  description: 'diagramUnwrap() removes reactive proxies before the core.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify({ plain: diagramUnwrap({ nodes: [{ id: 'a' }] }), event: diagramEventName('update:nodes', 'vue') });
  },
});
