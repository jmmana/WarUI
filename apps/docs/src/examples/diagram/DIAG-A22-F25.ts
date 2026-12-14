import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F25',
  title: 'Adaptive performance degradation',
  description: 'When frames take longer than the budget the controller switches decorative animation off and recovers once frames are fast again.',
  expectedBehavior: 'Simulate slow frames: isAnimationEnabled() turns false and in-flight tweens snap to their end. Simulate good frames: animation returns.',
  controls: [{ name: 'slow', label: 'Simulate slow frames', type: 'checkbox', default: false }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 20);
    const out = addReadout(target);
    for (let i = 0; i < 12; i += 1) el.extras.reportFrame(values.slow ? 40 : 8);
    out.textContent = `Degraded: ${Boolean(values.slow)}; animations effective: ${el.extras.isAnimationEnabled()}`;
  },
});
