import { DiagramAwareness } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A26-F07',
  title: 'Remote cursors',
  description: 'cursors() maps remote pointers into the local view.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const a = new DiagramAwareness(); a.update({ user: 'bo', name: 'Bo', color: 'accent-1', initials: 'B', cursor: { x: 10, y: 10 }, selection: ['n1'], viewport: { x: 0, y: 0, width: 400, height: 300 } }); return a.cursors({ x: 100, y: 0, zoom: 2 }); })());
  },
});
