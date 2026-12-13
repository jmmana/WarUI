import { DiagramSerializerRegistry } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F05',
  title: 'Custom serializers',
  description: 'DiagramSerializerRegistry round-trips Date and Map values.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramSerializerRegistry(); const back = s.parse(s.stringify({ when: new Date(0), tags: new Map([['k', 1]]) })) as { when: Date; tags: Map<string, number> }; return { when: back.when.toISOString(), tags: [...back.tags] }; })());
  },
});
