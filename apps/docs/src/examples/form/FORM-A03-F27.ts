import type { WarForm } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<fieldset data-war-array="guests" id="a03f27-guests">
<legend>Guests</legend>
<div data-rows></div>
<button type="button" data-add>Add guest</button>
</fieldset>`;

interface Guest {
  id: string;
  email: string;
}

/** One row per guest; the page draws what `fieldArray()` holds. */
function renderRows(form: WarForm): void {
  const list = form.fieldArray('guests');
  const rows = form.querySelector('[data-rows]')!;
  rows.replaceChildren(
    ...list.items.map(({ key, index, path }) => {
      const row = form.ownerDocument.createElement('div');
      row.dataset['key'] = key;
      row.innerHTML = `<label for="a03f27-${index}">Guest ${index + 1} email</label>
<input id="a03f27-${index}" name="${path}.email">
<button type="button" aria-label="Move guest ${index + 1} up">Up</button>
<button type="button" aria-label="Move guest ${index + 1} down">Down</button>
<button type="button" aria-label="Remove guest ${index + 1}">Remove</button>`;
      const [up, down, remove] = row.querySelectorAll('button');
      const then = (run: Promise<void>) =>
        void run.then(() => renderRows(form));
      up!.addEventListener('click', () => then(list.move(index, index - 1)));
      down!.addEventListener('click', () => then(list.move(index, index + 1)));
      remove!.addEventListener('click', () => then(list.remove(index)));
      return row;
    }),
  );
}

const example: Example = {
  featureId: 'FORM-A03-F27',
  title: 'Rows that keep their errors',
  description:
    'fields.guests takes itemRules for each row, rules.minItems, maxItems and unique for the list, itemKey and itemLabel. A list message shows at data-war-array="guests", a row message says its row, and both follow the item when rows are added, removed or moved. war-form-field-validated carries the path and the itemKey.',
  expectedBehavior:
    'A repeated email is flagged on the later row, moving a row takes its error along and a sixth row is one too many.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'unique', label: 'unique emails', type: 'checkbox', default: true },
    { name: 'max', label: 'maxItems', type: 'number', default: 5 },
  ],
  sources: demoSources(
    fields,
    "form.fields = {\n  guests: {\n    itemKey: 'id',\n    itemLabel: 'Guest',\n    itemRules: { email: { required: true, email: true } },\n    rules: { minItems: 1, maxItems: 5, unique: 'email' },\n  },\n};",
  ),
  async render(target, values) {
    let next = 2;
    const form = await renderFormDemo(target, {
      fields: `${fields}\n<button type="submit">Send</button>`,
      properties: {
        validateOn: 'change',
        initialValues: {
          guests: [
            { id: 'g1', email: 'ana@example.com' },
            { id: 'g2', email: '' },
          ],
        },
        fields: {
          guests: {
            itemKey: 'id',
            itemLabel: 'Guest',
            itemRules: { email: { required: true, email: true } },
            rules: {
              minItems: 1,
              maxItems: Number(values['max'] ?? 5),
              ...(values['unique'] !== false && { unique: 'email' }),
            },
          },
        },
      },
      panel: (element) => element.getErrors(),
    });
    await form.getState();
    renderRows(form);
    form.querySelector('[data-add]')!.addEventListener('click', () => {
      const guest: Guest = { id: `g${++next}`, email: '' };
      void form
        .fieldArray('guests')
        .append(guest)
        .then(() => renderRows(form));
    });
  },
};

export default example;
