import { DiagramBookmarks } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A17-F24',
  title: 'View bookmarks',
  description: 'DiagramBookmarks saves named viewports and paths.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const b = new DiagramBookmarks(); b.save('overview', { x: 0, y: 0, zoom: 1, width: 400, height: 300 }, ['root']); b.save('detail', { x: -400, y: -200, zoom: 2, width: 400, height: 300 }, ['root', 'sub']); return { names: b.names, detail: b.get('detail') }; })());
  },
});
