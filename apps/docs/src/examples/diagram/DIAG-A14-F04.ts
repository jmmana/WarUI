import { diagramFromParentKeys } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F04',
  title: 'Flat array with parent keys',
  description: 'diagramFromParentKeys() builds nodes and edges from parent references.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFromParentKeys([{ empId: 1, boss: null, name: 'Ada' }, { empId: 2, boss: 1, name: 'Bo' }, { empId: 3, boss: 1, name: 'Cy' }], { key: 'empId', parent: 'boss', text: 'name' }));
  },
});
