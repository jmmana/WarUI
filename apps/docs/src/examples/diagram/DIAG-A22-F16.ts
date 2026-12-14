import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F16',
  title: 'Animated viewport pan and zoom',
  description: 'extras.animateViewport() eases the viewport to a target using the viewport category.',
  expectedBehavior: 'The view glides to the chosen node; a second request while moving retargets from the current position. Reduced motion jumps directly.',
  controls: [{ name: 'duration', label: 'Viewport duration (ms)', type: 'number', default: 450, min: 0, max: 2000 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 12);
    el.animation = { categories: { viewport: { duration: Number(values.duration) } } };
    const out = addReadout(target);
    const go = (x: number, y: number, zoom: number) =>
      void el.extras.animateViewport({ x, y, zoom }).then((r) => {
        out.textContent = `Viewport tween: ${r.outcome}`;
      });
    addButton(target, 'Go to first node', () => go(0, 0, 1));
    addButton(target, 'Go to last node', () => go(300, 200, 1.4));
  },
});
