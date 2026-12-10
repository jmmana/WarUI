import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F21',
  title: 'Choreographed sequences',
  description: 'Several tweens can be chained or staggered; the sequence resolves when every step has finished.',
  expectedBehavior: 'The nodes slide down one after another, each starting after the previous; the readout lists the finish order.',
  controls: [{ name: 'stagger', label: 'Stagger (ms)', type: 'number', default: 120, min: 0, max: 500 }],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.animation = { duration: 300 };
    const out = addReadout(target);
    addButton(target, 'Play sequence', () => {
      const order: string[] = [];
      const ids = el.model.nodes.map((n: { id: string }) => n.id);
      const runs = ids.map(
        (id: string, i: number) =>
          new Promise<void>((resolve) =>
            setTimeout(() => {
              const node = el.model.nodes.find((n: { id: string }) => n.id === id);
              void el.extras.animateNodes(new Map([[id, { x: node?.x ?? 0, y: (node?.y ?? 0) + 80 }]])).then(() => {
                order.push(id);
                resolve();
              });
            }, i * Number(values.stagger)),
          ),
      );
      void Promise.all(runs).then(() => {
        out.textContent = `Finished in order: ${order.join(', ')}`;
      });
    });
  },
});
