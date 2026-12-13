import { diagramGroupBorderPort } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F21',
  title: 'Container edges',
  description: 'diagramGroupBorderPort() gives the border point facing another node.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramGroupBorderPort({ x: 0, y: 0, width: 100, height: 100 }, { x: 500, y: 50 }));
  },
});
