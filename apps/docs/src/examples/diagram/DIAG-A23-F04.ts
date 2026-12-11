import { diagramEdgeFocusStep } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A23-F04',
  title: 'Edge-following navigation',
  description: 'diagramEdgeFocusStep() cycles edges and jumps to the other end.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramEdgeFocusStep([{ id: 'e1', from: 'a', to: 'b', label: 'yes' }, { id: 'e2', from: 'b', to: 'c' }, { id: 'e3', from: 'a', to: 'c' }], 'a', 'out', 0), diagramEdgeFocusStep([{ id: 'e1', from: 'a', to: 'b', label: 'yes' }, { id: 'e2', from: 'b', to: 'c' }, { id: 'e3', from: 'a', to: 'c' }], 'a', 'out', 1), diagramEdgeFocusStep([{ id: 'e1', from: 'a', to: 'b', label: 'yes' }, { id: 'e2', from: 'b', to: 'c' }, { id: 'e3', from: 'a', to: 'c' }], 'c', 'in')]);
  },
});
