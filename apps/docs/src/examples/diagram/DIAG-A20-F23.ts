import { DiagramEventBus } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F23',
  title: 'Typed events',
  description: 'A typed event map gives on() precise argument types.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const bus = new DiagramEventBus<{ selectionChanged: { added: string[]; removed: string[] } }>(); const seen: string[] = []; bus.on('selectionChanged', (a) => seen.push(`+${a.added.length} -${a.removed.length}`)); bus.emit('selectionChanged', { added: ['a', 'b'], removed: ['c'] }); return seen; })());
  },
});
