import { diagramCheckPayload } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F24',
  title: 'Shared payload types',
  description: 'diagramCheckPayload() checks event payloads against a shape.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramCheckPayload({ id: 'a', x: 1 }, { id: 'string', x: 'number' }), diagramCheckPayload({ id: 'a', x: '1' }, { id: 'string', x: 'number' })]);
  },
});
