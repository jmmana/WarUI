import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F20',
  title: 'Interruption and retargeting',
  description: 'A new animation on the same key starts from where the previous one currently is, so rapid commands never jump.',
  expectedBehavior: 'Click Left and Right quickly: the node reverses smoothly from its current position instead of snapping to a start point.',
  controls: [],
  setup(element, _values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.animation = { duration: 1200, easing: 'ease-in-out' };
    const out = addReadout(target);
    const move = (x: number) => {
      const node = el.model.nodes.find((n: { id: string }) => n.id === 'n0');
      void el.extras.animateNodes(new Map([['n0', { x, y: node?.y ?? 40 }]])).then(() => {
        out.textContent = `Node x: ${Math.round(el.model.nodes.find((n: { id: string }) => n.id === 'n0')?.x ?? 0)}`;
      });
    };
    addButton(target, 'Left', () => move(40));
    addButton(target, 'Right', () => move(500));
  },
});
