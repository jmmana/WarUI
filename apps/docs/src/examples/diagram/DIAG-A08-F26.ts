import { diagramPlacementKey } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F26',
  title: 'Keyboard placement',
  description: 'diagramPlacementKey() moves a ghost with arrows and confirms with Enter.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(['p', 'ArrowRight', 'ArrowDown', 'Enter'].reduce((s, k) => diagramPlacementKey(s, k), { active: false, x: 0, y: 0, placed: null as { x: number; y: number } | null }));
  },
});
