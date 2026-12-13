import { diagramReflowCheck } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A29-F23',
  title: 'Zoom, RTL and narrow viewports',
  description: 'diagramReflowCheck() reports stacked layout and hidden panels.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify([1, 2, 4].map((zoom) => diagramReflowCheck({ width: 800, zoom, dir: 'rtl' }, [{ id: 'inspector', minWidth: 300 }, { id: 'minimap', minWidth: 100 }])));
  },
});
