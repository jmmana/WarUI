import { diagramMinimapPlacement } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F02',
  title: 'Corner and size',
  description: 'diagramMinimapPlacement() positions and collapses the minimap.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['top-left', 'top-right', 'bottom-left', 'bottom-right'] as const).map((c) => diagramMinimapPlacement({ width: 800, height: 600 }, { width: 200, height: 100 }, c)));
  },
});
