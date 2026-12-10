import { addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F18',
  title: 'Static fallbacks for continuous effects',
  description: 'Flow and pulse effects fall back to a static rendering (a solid, thicker stroke) whenever animation is off, so the information they carry is never lost.',
  expectedBehavior: 'Turn animation off: the diagram still marks the active path, now with a static cue instead of motion.',
  controls: [{ name: 'enabled', label: 'animation.enabled', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.animation = { enabled: Boolean(values.enabled) };
    el.animatedEdges = true;
    el.select(['n1', 'n2']);
    const out = addReadout(target);
    setTimeout(() => {
      out.textContent = el.extras.isAnimationEnabled() ? 'Continuous flow effect running' : 'Static fallback: effect shown without motion';
    });
  },
});
