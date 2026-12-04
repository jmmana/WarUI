import {
  reliabilityExample,
  native,
  panel,
  slider,
} from '../../lib/collapse-reliability-example.js';

export default reliabilityExample(
  'COLL-A09-F01',
  'Rendering cost and frame budget',
  'Update the label many times. Updates are batched and the frame meter compares the cost with the budget.',
  [
    slider('updates', 'Updates per click', 100, 1, 2000),
    slider('budget', 'Budget (ms)', 16, 1, 100),
  ],
  async (target, { updates, budget }) => {
    const view = await native(target);
    view.renderBudget = Number(budget);
    const output = panel(target, 'Frame meter');
    const button = target.ownerDocument.createElement('button');
    button.type = 'button';
    button.textContent = 'Update label';
    button.onclick = () => {
      const before = view.perf.samples;
      for (let at = 0; at < Number(updates); at += 1)
        view.label = `Label ${at}`;
      void view.updateComplete.then(() => {
        const { p95, budget: limit, withinBudget, samples } = view.perf;
        output.value = `${Number(updates)} updates, ${samples - before} render, p95 ${p95.toFixed(2)} ms of ${limit} ms (${withinBudget ? 'within' : 'over'} budget)`;
      });
    };
    target.append(button);
  },
  '<war-collapse label="Details" render-budget="16"></war-collapse>\n<script>console.log(document.querySelector("war-collapse").perf);</script>',
);
