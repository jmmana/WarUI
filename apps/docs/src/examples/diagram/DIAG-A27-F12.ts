import { diagramStaticSvg } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F12',
  title: 'Static SVG snapshot',
  description: 'diagramStaticSvg() renders the model on the server.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramStaticSvg([{ id: 'a', x: 0, y: 0, width: 100, height: 40, text: 'Start' }, { id: 'b', x: 200, y: 0, width: 100, height: 40 }], [{ from: 'a', to: 'b' }]));
  },
});
