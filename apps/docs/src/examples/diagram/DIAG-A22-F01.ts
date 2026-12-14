import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F01',
  title: 'Global animation toggle',
  description: 'animation.enabled switches every WarDiagram animation on or off; isAnimationEnabled() reports the effective state.',
  expectedBehavior:
    'With animations enabled, Shuffle layout glides the nodes to their new positions. With animations disabled they jump at once. Toggling while a tween runs snaps it to its target.',
  controls: [{ name: 'enabled', label: 'animation.enabled', type: 'checkbox', default: true }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 12);
    el.animation = { enabled: Boolean(values.enabled), duration: 600 };
    const out = addReadout(target);
    el.addEventListener('war-animation-config-change', (e) => {
      const d = (e as CustomEvent<{ previous: boolean; next: boolean }>).detail;
      out.textContent = `animationConfigChange: ${d.previous} -> ${d.next}`;
    });
    let flip = false;
    addButton(target, 'Shuffle layout', () => {
      flip = !flip;
      const targets = new Map<string, { x: number; y: number }>();
      el.model.nodes.forEach((n: { id: string }, i: number) =>
        targets.set(n.id, { x: 40 + (flip ? 3 - (i % 4) : i % 4) * 170, y: 40 + Math.floor(i / 4) * 110 }),
      );
      void el.extras.animateNodes(targets);
      out.textContent = `isAnimationEnabled(): ${el.extras.isAnimationEnabled()}`;
    });
  },
});
