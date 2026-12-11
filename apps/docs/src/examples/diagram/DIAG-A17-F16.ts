import { diagramSearchAdvanced } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F16',
  title: 'Advanced search',
  description: 'Search by data field, regular expression or predicate.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramSearchAdvanced([{ id: 'a', text: 'Server 1', data: { env: 'prod' } }, { id: 'b', text: 'Server 2', data: { env: 'dev' } }, { id: 'c', text: 'Router' }], { field: { name: 'env', value: 'prod' } }).ids, diagramSearchAdvanced([{ id: 'a', text: 'Server 1', data: { env: 'prod' } }, { id: 'b', text: 'Server 2', data: { env: 'dev' } }, { id: 'c', text: 'Router' }], { regex: '^server \\d$' }).ids, diagramSearchAdvanced([{ id: 'a', text: 'Server 1', data: { env: 'prod' } }, { id: 'b', text: 'Server 2', data: { env: 'dev' } }, { id: 'c', text: 'Router' }], { predicate: (i) => i.id === 'c' }).ids]);
  },
});
