import { addButton, addReadout, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F09',
  title: 'Animated layout transitions',
  description: 'runLayout() glides every node from its old to its new position instead of jumping.',
  expectedBehavior:
    'Relayout animates the nodes over animation.duration; with animation disabled or reduced motion they jump. The layout is applied immediately, so the final model is identical either way.',
  controls: [
    { name: 'type', label: 'Layout', type: 'select', default: 'hierarchical', options: selectOptions(['hierarchical', 'grid', 'circular']) },
    { name: 'duration', label: 'Duration (ms)', type: 'number', default: 500, min: 0, max: 2000 },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 12);
    el.animation = { duration: Number(values.duration), easing: 'emphasized' };
    const out = addReadout(target);
    el.addEventListener('war-animation-end', () => {
      out.textContent = `Settled; running tweens: ${el.extras.animator.running}`;
    });
    addButton(target, 'Relayout', () => {
      el.runLayout({ type: String(values.type), viewportAfter: 'keepCurrent' });
      out.textContent = `Animating ${el.extras.animator.running} nodes`;
    });
  },
});
