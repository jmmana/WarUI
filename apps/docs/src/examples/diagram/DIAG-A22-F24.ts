import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F24',
  title: 'Custom property tweening API',
  description: 'extras.animate(key, from, to, onFrame) tweens any numeric properties with the configured easing; onFrame receives the interpolated values and the progress.',
  expectedBehavior: 'Animating a custom width and opacity prints each frame summary; the final frame equals the target values exactly.',
  controls: [],
  setup(element, _values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.animation = { duration: 500 };
    const out = addReadout(target);
    addButton(target, 'Tween width and opacity', () => {
      let frames = 0;
      void el.extras
        .animate('props', { width: 130, opacity: 1 }, { width: 220, opacity: 0.4 }, (v, p) => {
          frames += 1;
          out.textContent = `width ${v.width?.toFixed(0)}, opacity ${v.opacity?.toFixed(2)}, progress ${(p * 100).toFixed(0)}%, frames ${frames}`;
        })
        .then((r) => {
          out.textContent += ` -> ${r.outcome}`;
        });
    });
  },
});
