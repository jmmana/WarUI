import { diagramToolbarPosition } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A19-F12',
  title: 'Quick-action toolbar',
  description: 'diagramToolbarPosition() places the toolbar next to the selection.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramToolbarPosition({ x: 100, y: 100, width: 50, height: 50 }, { width: 100, height: 30 }, { width: 400, height: 300 }));
  },
});
