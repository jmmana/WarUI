import { DIAGRAM_EASING_PRESETS } from '@warlockcode/warui-core';
import { addButton, addReadout, lab, loadFlow, selectOptions } from '../../lib/diagram-lab.js';
import { createDiagramFeatureExample } from '../../lib/diagram-example.js';

export default createDiagramFeatureExample({
  featureId: 'DIAG-A22-F02',
  title: 'Duration and easing presets',
  description: 'animation.duration and animation.easing control all transitions; each named preset maps to a documented cubic-bezier.',
  expectedBehavior:
    'Replay moves the nodes with the selected duration and easing and reports the measured time. A duration of 0 behaves exactly like disabled animation.',
  controls: [
    { name: 'duration', label: 'Duration (ms)', type: 'number', default: 300, min: 0, max: 2000 },
    { name: 'easing', label: 'Easing', type: 'select', default: 'standard', options: selectOptions(Object.keys(DIAGRAM_EASING_PRESETS)) },
  ],
  setup(element, values, target) {
    const el = lab(element);
    loadFlow(el, 6);
    el.animation = { duration: Number(values.duration), easing: String(values.easing) };
    const out = addReadout(target);
    const bezier = DIAGRAM_EASING_PRESETS[String(values.easing) as keyof typeof DIAGRAM_EASING_PRESETS];
    out.textContent = `cubic-bezier(${bezier?.join(', ') ?? ''})`;
    let flip = false;
    addButton(target, 'Replay transition', () => {
      flip = !flip;
      const t0 = performance.now();
      const targets = new Map(el.model.nodes.map((n: { id: string }, i: number) => [n.id, { x: 40 + i * 90, y: flip ? 200 : 40 }] as const));
      void el.extras.animateNodes(targets).then(() => {
        out.textContent = `${el.extras.getResolvedAnimation('layout').easing}: ${Math.round(performance.now() - t0)} ms`;
      });
    });
  },
});
