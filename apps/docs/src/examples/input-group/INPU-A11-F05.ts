import { warInputGroupExample } from '../../lib/input-group-example.js';

export default warInputGroupExample(
  'INPU-A11-F05',
  'Many instances on one page',
  'The cost per instance is measured with two hundred groups.',
  {
    attributes: [['label', 'Many instances']],
    setup: async ({ g, stage, doc, log, button, el }) => {
      button('Create 200', async () => {
        const start = performance.now();
        const box = el('div');
        stage.append(box);
        const made = Array.from({ length: 200 }, () =>
          box.appendChild(doc.createElement('war-input-group')),
        );
        await Promise.all(made.map((x) => (x as typeof g).updateComplete));
        log(
          `${((performance.now() - start) / 200).toFixed(2)} ms per instance`,
        );
        box.remove();
      });
    },
    code: "button('Create 200', async () => { const start = performance.now(); const box = el('div'); stage.append(box); const made = Array.from({ length: 200 }, () => box.appendChild(doc.createElement('war-input-group'))); await Promise.all(made.map((x) => (x as typeof g).updateComplete)); log(`${((performance.now() - start) / 200).toFixed(2)} ms per instance`); box.remove(); });",
  },
);
