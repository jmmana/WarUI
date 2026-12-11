import { diagramPaletteDropTarget, diagramSplitEdge } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A08-F22',
  title: 'Drop onto containers and edges',
  description: 'diagramPaletteDropTarget() and diagramSplitEdge() insert into a container or split a connector.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([diagramPaletteDropTarget({ x: 5, y: 5 }, [{ id: 'c', x: 0, y: 0, width: 100, height: 100 }]), diagramPaletteDropTarget({ x: 200, y: 52 }, [], [{ id: 'e', points: [{ x: 150, y: 50 }, { x: 250, y: 50 }] }]), diagramSplitEdge({ id: 'e', from: 'a', to: 'b' }, 'n')]);
  },
});
