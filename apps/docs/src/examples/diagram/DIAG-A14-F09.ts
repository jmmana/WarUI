import { diagramFromParentKeys } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F09',
  title: 'Getter field mapping',
  description: 'A mapped field may be a function of the item.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramFromParentKeys([{ empId: 1, boss: null, name: 'Ada' }, { empId: 2, boss: 1, name: 'Bo' }, { empId: 3, boss: 1, name: 'Cy' }], { key: 'empId', parent: 'boss', text: (x) => `${x.name} #${x.empId}` }).nodes.map((n) => n.text));
  },
});
