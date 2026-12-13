import { DiagramEventBus, diagramLinkDraw } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F18',
  title: 'Link draw events',
  description: 'diagramLinkDraw() validates the target and reports why not.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const bus = new DiagramEventBus<Record<string, unknown>>(); const ends: unknown[] = []; bus.on('linkDrawEnd', (a) => ends.push(a)); diagramLinkDraw(bus, 'a', 'b', () => 'Cycles are not allowed'); diagramLinkDraw(bus, 'a', 'c'); return ends; })());
  },
});
