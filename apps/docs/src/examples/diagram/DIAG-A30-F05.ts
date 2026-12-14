import { DiagramEventConsole } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A30-F05',
  title: 'Event console',
  description: 'DiagramEventConsole streams the events the diagram emits.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const c = new DiagramEventConsole(); c.log('nodeSelect', { id: 'a' }); c.log('zoomChanged', 1.5); return c.lines; })());
  },
});
