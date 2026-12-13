import { DiagramCollab } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F01',
  title: 'Opt-in collaboration',
  description: 'DiagramCollab is inactive unless enabled.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([new DiagramCollab('ana').enabled, new DiagramCollab('ana', { enabled: false }).local('add', 'n')]);
  },
});
