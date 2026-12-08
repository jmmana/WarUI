import { warListBoxExample } from '../../lib/list-box-example.js';

export default warListBoxExample(
  'LIST-A05-F05',
  'Two-way binding and models',
  'In controlled mode the owner state decides what the view shows.',
  {
    attributes: [
      ['label', 'Controlled'],
      ['controlled', true],
      ['value', 'apple'],
    ],
    setup: ({ s, stage, log, el }) => {
      const model = el('p', 'model: apple');
      stage.append(model);
      s.addEventListener('war-change', (event) => {
        const next = (event as CustomEvent<{ value: string[] }>).detail.value;
        if (next[0] === 'banana') {
          log('owner rejected banana');
          return;
        }
        s.value = next;
        model.textContent = `model: ${next.join()}`;
      });
    },
    code: "const model = el('p', 'model: apple');\nstage.append(model);\ns.addEventListener('war-change', (event) => { const next = (event as CustomEvent<{ value: string[] }>).detail.value; if (next[0] === 'banana') { log('owner rejected banana'); return; } s.value = next; model.textContent = `model: ${next.join()}`; });",
  },
);
