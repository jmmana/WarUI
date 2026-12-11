import { diagramRenderDualTemplate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F24',
  title: 'Dual node templates',
  description: 'One template provides an SVG and a canvas draw function.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const t = { svg: (d: { name: string }) => `<text>${d.name}</text>`, canvas: (d: { name: string }, c: { ops: string[] }) => { c.ops.push(`fillText ${d.name}`); } }; return [diagramRenderDualTemplate(t, { name: 'Server' }, 'svg'), diagramRenderDualTemplate(t, { name: 'Server' }, 'canvas')]; })());
  },
});
