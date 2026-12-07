import {
  button,
  dataPager,
  dataPagerExample,
  dataPagerSource,
} from '../../lib/data-pager-example.js';

export default dataPagerExample(
  {
    featureId: 'DATAP-A09-F01',
    title: 'Rendering cost and frame budget',
    description: 'diagnostics() reports render time against render-budget.',
    expectedBehavior: 'Render time stays within the budget.',
    controls: [
      {
        name: 'total',
        label: 'Items',
        type: 'number',
        default: 100000,
        min: 10,
        max: 10000000,
      },
      {
        name: 'budget',
        label: 'Budget ms',
        type: 'number',
        default: 16,
        min: 1,
        max: 100,
      },
    ],
    render(target, values) {
      const { pager } = dataPager(target, [
        ['total', String(values.total)],
        ['numbered', true],
        ['render-budget', String(values.budget)],
      ]);
      const note = target.ownerDocument.createElement('p');
      target.append(note);
      button(target, 'Next and measure', () => {
        pager.next();
        void pager.updateComplete.then(() => {
          const d = pager.diagnostics();
          note.textContent = `${d.lastRenderMs.toFixed(1)} ms, ${d.withinBudget ? 'within' : 'over'} budget`;
        });
      });
    },
  },
  (frame) =>
    dataPagerSource(frame, [
      ['total', '100000'],
      ['numbered', true],
    ]),
);
