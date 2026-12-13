import { DiagramViewportStore, diagramMinimapMirror } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F26',
  title: 'External minimap',
  description: 'diagramMinimapMirror() renders into a host outside the diagram.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const s = new DiagramViewportStore({ x: 0, y: 0, zoom: 1, width: 400, height: 300 }); const seen: number[] = []; diagramMinimapMirror(s, (v) => seen.push(v.zoom)); s.set({ zoom: 2 }); s.set({ zoom: 3 }); return seen; })());
  },
});
