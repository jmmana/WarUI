import { diagramExportPlan } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A21-F23',
  title: 'Export with any renderer',
  description: 'diagramExportPlan() chooses the source for PNG or SVG.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((['svg', 'canvas'] as const).flatMap((renderer) => (['png', 'svg'] as const).map((format) => diagramExportPlan({ renderer, format, region: { x: 0, y: 0, width: 800, height: 600 }, scale: 2 }))));
  },
});
