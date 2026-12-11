import { DiagramEventBus, diagramDragProposal } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F17',
  title: 'Drag events',
  description: 'diagramDragProposal() lets handlers adjust or cancel a drag.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const bus = new DiagramEventBus<Record<string, unknown>>(); bus.on('drag', (a) => { const p = (a as { position: { x: number; y: number } }).position; p.x = Math.round(p.x / 20) * 20; }); return diagramDragProposal(bus, 'n1', { x: 0, y: 0 }, { x: 33, y: 7 }); })());
  },
});
