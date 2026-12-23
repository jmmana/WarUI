import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f25-due', 'Due date', 'due', 'type="date"')}
${field('a01f25-first', 'First item', 'rows[0].title')}
<div><label for="a01f25-out">Exported JSON</label><textarea id="a01f25-out" data-out readonly></textarea></div>
<div><label for="a01f25-in">JSON to import</label><textarea id="a01f25-in" data-in></textarea></div>
<p role="alert" data-error></p>`;

const getArea = (form: Element, name: string) =>
  form.querySelector<HTMLTextAreaElement>(`[data-${name}]`)!;

const example: Example = {
  featureId: 'FORM-A01-F25',
  title: 'Export and import state',
  description:
    'exportState() gives versioned JSON-safe data with tagged Date, BigInt, Map and Set; passwords are left out. importState(json) checks all of it before changing anything. registerFormSerializer() adds your own types.',
  expectedBehavior:
    'Paste an export into the second box and Import: the same values come back, with flags when included. Bad JSON shows an error.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'flags',
      label: 'Include dirty and touched flags',
      type: 'checkbox',
      default: false,
    },
  ],
  sources: demoSources(
    fields,
    "registerFormSerializer('Money', { test: (v) => v instanceof Money, serialize: (m) => m.cents, deserialize: (cents) => new Money(cents) });\nconst json = JSON.stringify(await form.exportState({ flags: true }));\nawait form.importState(json);",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields,
      properties: {
        initialValues: { due: '2026-01-02', rows: [{ title: 'Design' }] },
      },
      actions: {
        Export: async (form) => {
          const state = await form.exportState({
            flags: values['flags'] === true,
          });
          getArea(form, 'out').value = JSON.stringify(state);
        },
        Import: async (form, say) => {
          const error = form.querySelector('[data-error]')!;
          error.textContent = '';
          try {
            await form.importState(getArea(form, 'in').value);
            say('State imported');
          } catch (problem) {
            error.textContent = `Not imported: ${(problem as Error).message}`;
          }
        },
      },
      panel: (form) => ({
        values: form.formState.values,
        dirtyFields: form.dirtyFields,
      }),
    });
  },
};

export default example;
