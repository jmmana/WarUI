import { diagramLanePhaseCell, diagramPoolLanes } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A09-F17',
  title: 'Phases',
  description: 'diagramLanePhaseCell() finds the lane and phase of a point.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify(diagramLanePhaseCell({ x: 150, y: 120 }, diagramPoolLanes({ x: 0, y: 0, width: 400, height: 200 }, [{ id: 'a', size: 1 }, { id: 'b', size: 1 }]), [{ id: 'p1', from: 0, to: 100 }, { id: 'p2', from: 100, to: 400 }]));
  },
});
