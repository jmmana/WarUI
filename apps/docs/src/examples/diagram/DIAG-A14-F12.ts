import { diagramWriteBack } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F12',
  title: 'Two-way binding',
  description: 'diagramWriteBack() writes edits into the bound array.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const src = [{ id: 'a', text: 'x' }]; diagramWriteBack(src, { op: 'update', key: 'a', patch: { text: 'renamed' } }); diagramWriteBack(src, { op: 'add', key: 'b', item: { id: 'b', text: 'new' } }); return src; })());
  },
});
