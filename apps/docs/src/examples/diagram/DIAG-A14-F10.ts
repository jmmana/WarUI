import { diagramFromParentKeys } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F10',
  title: 'Source objects on elements',
  description: 'Every node keeps a reference to its source object.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const rows = [{ empId: 1, boss: null, name: 'Ada' }, { empId: 2, boss: 1, name: 'Bo' }, { empId: 3, boss: 1, name: 'Cy' }]; const r = diagramFromParentKeys(rows, { key: 'empId', parent: 'boss' }); return { sameObject: r.nodes[1]!.source === rows[1], name: (r.nodes[1]!.source as { name: string }).name }; })());
  },
});
