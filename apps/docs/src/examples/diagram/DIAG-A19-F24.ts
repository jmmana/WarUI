import { diagramRenderWith, diagramResizeHandles } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F24',
  title: 'Custom handle templates',
  description: 'A template replaces a handle\'s visuals; hit testing stays the same.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramResizeHandles({ x: 0, y: 0, width: 100, height: 50 }, 'corners').map((h) => diagramRenderWith(h, {}, (x) => `custom ${x.id}`, (x) => x.id)));
  },
});
