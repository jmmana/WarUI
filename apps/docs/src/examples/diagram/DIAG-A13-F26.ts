import { diagramBatches } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A13-F26',
  title: 'Large pastes in batches',
  description: 'diagramBatches() applies items in batches with progress.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const progress: number[] = []; const batches = diagramBatches(Array.from({ length: 5000 }, (_, i) => i), 1000, () => {}, (d) => progress.push(d)); return { batches, progress }; })());
  },
});
