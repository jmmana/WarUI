import {
  button,
  mountDivider,
  panel,
  reliabilityExample,
  slider,
} from '../../lib/divider-reliability-example.js';

export default reliabilityExample(
  'DIVI-A09-F01',
  'Rendering cost and frame budget',
  'Update the label many times. Updates are batched into one render and the frame meter compares its cost with the budget.',
  'perf / renderBudget',
  'Rendering never delays announcements: the live region is flushed on its own short timer.',
  [
    slider('updates', 'Updates per click', 100, 1, 2000),
    slider('budget', 'Budget (ms)', 16, 1, 100),
  ],
  (target, { updates, budget }) => {
    const view = mountDivider(target, { renderBudget: Number(budget) });
    const output = panel(target, 'Frame meter');
    button(target, 'Update label', () => {
      const before = view.perf.samples;
      for (let at = 0; at < Number(updates); at += 1)
        view.label = `Label ${at}`;
      void view.updateComplete.then(() => {
        const { p95, budget: limit, withinBudget, samples } = view.perf;
        output.value = `${Number(updates)} updates, ${samples - before} render, p95 ${p95.toFixed(2)} ms of ${limit} ms (${withinBudget ? 'within' : 'over'} budget)`;
      });
    });
  },
  '<war-divider label="Section" render-budget="16"></war-divider>\n<script>console.log(document.querySelector("war-divider").perf);</script>',
);
