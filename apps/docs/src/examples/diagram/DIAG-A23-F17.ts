import { diagramLevelNavigate } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F17',
  title: 'Hierarchical navigation',
  description: 'diagramLevelNavigate() enters and exits groups.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const n = [{ id: 'g', x: 0, y: 0, width: 1, height: 1 }, { id: 'k1', parentId: 'g', x: 0, y: 0, width: 1, height: 1 }, { id: 'k2', parentId: 'g', x: 0, y: 0, width: 1, height: 1 }]; return [diagramLevelNavigate(n, null, 'g', 'Enter'), diagramLevelNavigate(n, 'g', 'k1', 'ArrowRight'), diagramLevelNavigate(n, 'g', 'k2', 'Escape')]; })());
  },
});
