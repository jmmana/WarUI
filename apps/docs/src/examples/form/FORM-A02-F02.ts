import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f02-a', 'Field a', 'a')}
${field('a02f02-b', 'Field b', 'b')}`;

const example: Example = {
  featureId: 'FORM-A02-F02',
  title: 'Controlled and uncontrolled fields',
  description:
    'mode says when the subscribers of one field hear of typing: controlled on each keystroke, uncontrolled on change and blur. defaultFieldMode covers fields without a mode. Switching keeps the value, the dirty state and the caret.',
  expectedBehavior:
    'Typing in a controlled field counts each keystroke; an uncontrolled one counts when you leave it. setValue updates both.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'a',
      label: 'Mode of a',
      type: 'select',
      default: 'default',
      options: ['default', 'controlled', 'uncontrolled'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'b',
      label: 'Mode of b',
      type: 'select',
      default: 'controlled',
      options: ['default', 'controlled', 'uncontrolled'].map((value) => ({
        value,
        label: value,
      })),
    },
    {
      name: 'defaultFieldMode',
      label: 'defaultFieldMode',
      type: 'select',
      default: 'uncontrolled',
      options: ['uncontrolled', 'controlled'].map((value) => ({
        value,
        label: value,
      })),
    },
  ],
  sources: demoSources(
    fields,
    "form.defaultFieldMode = 'uncontrolled';\nform.fields = { b: { mode: 'controlled' } };\nform.subscribeField('b', ({ value }) => draw(value), { slices: ['value'] });",
  ),
  async render(target, values) {
    const count = { a: 0, b: 0 };
    let print = () => {};
    const rules = Object.fromEntries(
      (['a', 'b'] as const).map((name) => {
        const mode = String(
          values[name] ?? (name === 'b' ? 'controlled' : 'default'),
        );
        return [name, mode === 'default' ? {} : { mode: mode as 'controlled' }];
      }),
    );
    await renderFormDemo(target, {
      fields,
      properties: {
        fields: rules,
        defaultFieldMode:
          values['defaultFieldMode'] === 'controlled'
            ? 'controlled'
            : 'uncontrolled',
      },
      actions: {
        'Set both': async (form) => {
          await form.setValue('a', 'from code');
          await form.setValue('b', 'from code');
        },
      },
      panel: (form) => ({ values: form.getValues(), renders: count }),
      setup: (form) => {
        print = () => {
          target.querySelector('pre')!.textContent = JSON.stringify(
            { values: form.getValues(), renders: count },
            null,
            2,
          );
        };
        for (const name of ['a', 'b'] as const)
          form.subscribeField(
            name,
            () => {
              count[name]++;
              print();
            },
            { slices: ['value'] },
          );
      },
    });
  },
};

export default example;
