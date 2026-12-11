import { diagramCopy, diagramCut, diagramPaste } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F14',
  title: 'Copy and delete permissions',
  description: 'copyable, deletable and readOnly restrict the operations.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramCopy([{ id: 'x', x: 0, y: 0, width: 1, height: 1, copyable: false }], [], ['x']), diagramCut([{ id: 'x', x: 0, y: 0, width: 1, height: 1, deletable: false }], [], ['x'])!.removeNodes, diagramCut([{ id: 'y', x: 0, y: 0, width: 1, height: 1 }], [], ['y'], { readOnly: true })]);
  },
});
