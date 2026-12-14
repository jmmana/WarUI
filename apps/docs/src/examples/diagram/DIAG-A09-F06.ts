import { diagramGroupFit } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F06',
  title: 'Auto-fit to children',
  description: 'diagramGroupFit() grows or shrinks a group, with a shrink policy.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramGroupFit({ x: 0, y: 0, width: 400, height: 400 }, [{ x: 100, y: 100, width: 50, height: 50 }]), diagramGroupFit({ x: 0, y: 0, width: 400, height: 400 }, [{ x: 100, y: 100, width: 50, height: 50 }], 16, 28, 'never')]);
  },
});
