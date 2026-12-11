import { DiagramChangeTracker } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A14-F15',
  title: 'Dirty fields and revert',
  description: 'Field-level dirty state with per-field and per-item revert.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = new DiagramChangeTracker([{ id: 'a', text: 'x', color: 'p' }]); t.update('a', { text: 'y', color: 'q' }); t.add({ id: 'n' }); const before = t.dirtyFields('a').sort(); t.revertField('a', 'color'); return { before, after: t.dirtyFields('a') }; })());
  },
});
