import { addButton, addReadout, lab, loadFlow } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F19',
  title: 'Animation lifecycle events and promises',
  description: 'animation-start, animation-end and animation-cancel events and the promise returned by animate() report how each animation finished.',
  expectedBehavior: 'The log lists start and end for a completed tween, and cancel with outcome interrupted when a second tween replaces it.',
  controls: [],
  setup(element, _values, target) {
    const el = lab(element);
    loadFlow(el, 4);
    el.animation = { duration: 400 };
    const out = addReadout(target);
    const log: string[] = [];
    for (const type of ['start', 'end', 'cancel'])
      el.addEventListener(`war-animation-${type}`, (e) => {
        log.push(`${type}:${(e as CustomEvent<{ key: string }>).detail.key}`);
        out.textContent = log.join(' ');
      });
    const run = (to: number) => el.extras.animate('demo', { v: 0 }, { v: to }, () => undefined, 'highlight');
    addButton(target, 'Run once', () => void run(1).then((r) => log.push(`promise:${r.outcome}`)));
    addButton(target, 'Run twice quickly', () => {
      void run(1).then((r) => log.push(`promise:${r.outcome}`));
      setTimeout(() => void run(2).then((r) => log.push(`promise:${r.outcome}`)), 100);
    });
  },
});
