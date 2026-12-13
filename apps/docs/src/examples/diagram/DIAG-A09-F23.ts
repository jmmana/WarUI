import { diagramGroupNavigate, diagramGroupOutline } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F23',
  title: 'Tree keyboard navigation',
  description: 'diagramGroupNavigate() and diagramGroupOutline() mirror the hierarchy.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramGroupNavigate([{ id: 'g', x: 0, y: 0, width: 300, height: 300 }, { id: 'h', x: 10, y: 10, width: 200, height: 200, parentId: 'g' }, { id: 'a', x: 20, y: 20, width: 50, height: 30, parentId: 'h' }], 'g', 'ArrowRight'), diagramGroupOutline([{ id: 'g', x: 0, y: 0, width: 300, height: 300 }, { id: 'h', x: 10, y: 10, width: 200, height: 200, parentId: 'g' }, { id: 'a', x: 20, y: 20, width: 50, height: 30, parentId: 'h' }])]);
  },
});
