import { DIAGRAM_FRAMEWORK_LIFECYCLE, DiagramAdapterLifecycle } from '@warlockcode/warui-core';
import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A27-F02',
  title: 'Lifecycle contract',
  description: 'DiagramAdapterLifecycle allows only valid transitions; each framework maps onto it.',
  expectedBehavior: 'The readout shows the computed result.',
  controls: [],
  async setup(element, values, target) {
    loadFlow(lab(element), 4);
    const out = addReadout(target);
    out.textContent = JSON.stringify((() => { const l = new DiagramAdapterLifecycle(); const steps = ['updating', 'mounted', 'updating', 'mounted', 'destroyed'].map((s) => [s, l.go(s as 'mounted')]); return { steps, map: DIAGRAM_FRAMEWORK_LIFECYCLE }; })());
  },
});
