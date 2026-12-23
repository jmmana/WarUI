import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<ol data-rows></ol>
<p role="status" aria-live="polite" data-moved></p>`;

const START = {
  tasks: ['Plan', 'Build', 'Test', 'Ship'].map((title) => ({ title })),
};

const example: Example = {
  featureId: 'FORM-A02-F21',
  title: 'State that follows rows',
  description:
    'fieldArray() (useFieldArray in React) gives each row a key; value, dirty, touched and errors move with it, and a focused input stays focused when moved with Alt and an arrow. Turning the keys off writes the values by index, which leaves the badges behind.',
  expectedBehavior:
    'With keys, the badges follow the row you move; without them they stay put.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'keys', label: 'Stable keys', type: 'checkbox', default: true },
    {
      name: 'badges',
      label: 'Show the state badges',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "const tasks = form.fieldArray('tasks');\nawait tasks.move(2, 0); // value, dirty, touched and error move together",
  ),
  async render(target, values) {
    const hasKeys = values['keys'] !== false;
    const rows = new Map<string, HTMLLIElement>();
    let draw = (_form: WarForm) => {};
    const move = async (form: WarForm, from: number, to: number) => {
      const list = form.fieldArray('tasks');
      const items = list.items;
      if (to < 0 || to >= items.length) return;
      if (hasKeys) await list.move(from, to);
      else {
        const next = items.map((item) => item.value);
        next.splice(to, 0, ...next.splice(from, 1));
        await form.setValue('tasks', next);
      }
      form.querySelector('[data-moved]')!.textContent =
        `Task moved to position ${to + 1}`;
      draw(form);
    };
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: START,
        // A rule for every row the list may have: it goes by index, not by key.
        validators: Object.fromEntries(
          Array.from({ length: 12 }, (_, index) => [
            `tasks[${index}].title`,
            (value: unknown) => (value ? undefined : 'Required'),
          ]),
        ),
      },
      actions: {
        'Mark row 2': async (form) => {
          await form.setValue('tasks[1].title', '', { shouldValidate: true });
          await form.setTouched('tasks[1].title');
          draw(form);
        },
        'Insert first': async (form) => {
          await form.fieldArray('tasks').insert(0, { title: 'New' });
          draw(form);
        },
        'Remove first': async (form) => {
          await form.fieldArray('tasks').remove(0);
          draw(form);
        },
        'Move task 3 up': (form) => move(form, 2, 1),
      },
      panel: (form) => ({
        values: form.getValues(),
        touched: form.touchedFields,
      }),
      setup: (form) => {
        const document = form.ownerDocument;
        const list = form.querySelector('[data-rows]')!;
        const createRow = () => {
          const row = document.createElement('li');
          row.innerHTML = `<input> <button type="button" data-step="-1">Up</button> <button type="button" data-step="1">Down</button> <span data-badges></span>`;
          return row;
        };
        draw = () => {
          const { items } = form.fieldArray('tasks');
          const keys = items.map((item) => (hasKeys ? item.key : item.path));
          for (const [key, row] of rows)
            if (!keys.includes(key)) {
              row.remove();
              rows.delete(key);
            }
          items.forEach((item, index) => {
            let row = rows.get(keys[index]!);
            if (!row) rows.set(keys[index]!, (row = createRow()));
            const input = row.querySelector('input')!;
            const path = `${item.path}.title`;
            input.name = path;
            input.value = String(form.getValue(path) ?? '');
            input.setAttribute('aria-label', `Task ${index + 1}`);
            for (const button of row.querySelectorAll('button')) {
              const step = Number(button.dataset['step']);
              button.setAttribute(
                'aria-label',
                `Move task ${index + 1} ${step < 0 ? 'up' : 'down'}`,
              );
              button.onclick = () => void move(form, index, index + step);
            }
            input.onkeydown = (event) => {
              const step = { ArrowUp: -1, ArrowDown: 1 }[event.key];
              if (!step || !event.altKey) return;
              event.preventDefault();
              void move(form, index, index + step);
            };
            const state = form.getFieldState(path);
            row.querySelector('[data-badges]')!.textContent =
              values['badges'] === false
                ? ''
                : [
                    state.dirty && 'dirty',
                    state.touched && 'touched',
                    state.error,
                  ]
                    .filter(Boolean)
                    .join(' ');
            // Moving a node drops its focus: only move the ones out of place.
            if (list.children[index] !== row)
              list.insertBefore(row, list.children[index] ?? null);
          });
        };
        draw(form);
        form.subscribe(() => draw(form));
        void form.getState().then(() => draw(form));
      },
    });
  },
};

export default example;
