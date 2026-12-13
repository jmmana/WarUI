import { DiagramHistory, DiagramHistoryGroup } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A12-F26',
  title: 'Multiple history stacks',
  description: 'DiagramHistoryGroup keeps stacks apart and collapses a modal editor into one step.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const g = new DiagramHistoryGroup(); const main = g.get('main'); const modal = g.get('modal'); modal.execute({ execute() {}, undo() {} }); modal.execute({ execute() {}, undo() {} }); g.collapse('modal', main, 'Modal edit'); return { ids: g.ids(), main: main.list }; })());
  },
});
