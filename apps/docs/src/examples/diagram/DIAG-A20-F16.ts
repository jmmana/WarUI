import { DiagramViewportStore } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A20-F16',
  title: 'Viewport methods',
  description: 'A viewport store reads and sets zoom and pan.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramViewportStore({ x: 0, y: 0, zoom: 1, width: 800, height: 600 }); const seen: number[] = []; s.watch((v) => seen.push(v.zoom)); s.set({ zoom: 2 }); s.set({ x: -100 }); return { seen, now: s.get() }; })());
  },
});
