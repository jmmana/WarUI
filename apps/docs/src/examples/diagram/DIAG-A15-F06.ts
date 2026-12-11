import { diagramFragment, diagramPasteFragment } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A15-F06',
  title: 'Selection fragments',
  description: 'diagramFragment() and diagramPasteFragment() move a selection with new ids.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const json = diagramFragment([{ id: 'a', x: 0, y: 0, width: 10, height: 10 }], [], ['a'])!; return diagramPasteFragment(json, ['a'])!.idMap; })());
  },
});
