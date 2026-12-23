import type { WarFormFieldSlice } from '@warlockcode/warui';
import type { Example } from '../../lib/examples.js';
import { demoSources, renderFormDemo } from '../../lib/form-model-example.js';

const fields = `<div><label for="a02f13-bio">Bio</label><textarea id="a02f13-bio" name="bio"></textarea></div>
<p data-counter aria-live="polite"></p>`;

const WIDGETS = ['value', 'dirty', 'touched'] as const;

const example: Example = {
  featureId: 'FORM-A02-F13',
  title: 'Field subscriptions',
  description:
    'subscribeField(path, listener, { slices }) tells of one field and only of the slices asked for: value, dirty, touched, error. React has useFieldState and useFieldValue.',
  expectedBehavior:
    'Typing counts for the value widget each time and for the dirty one once; leaving the field counts for the touched one.',
  element: 'war-form',
  status: 'stable',
  controls: WIDGETS.map((name) => ({
    name,
    label: `The first widget also hears ${name}`,
    type: 'checkbox' as const,
    default: name === 'value',
  })),
  sources: demoSources(
    fields,
    "const stop = form.subscribeField('bio', ({ value }) => count(value), {\n  slices: ['value'],\n});",
  ),
  async render(target, values) {
    const renders = { first: 0, dirty: 0, touched: 0 };
    const first: WarFormFieldSlice[] = WIDGETS.filter(
      (name) => (values[name] ?? name === 'value') === true,
    );
    await renderFormDemo(target, {
      fields,
      properties: { fields: { bio: { mode: 'controlled' } } },
      actions: {
        'Leave the field': (form) => form.setTouched('bio'),
        Reset: (form) => form.reset(),
      },
      panel: () => ({ renders }),
      setup: (form) => {
        const counter = form.querySelector('[data-counter]')!;
        const print = () => {
          target.querySelector('pre')!.textContent = JSON.stringify(
            { renders },
            null,
            2,
          );
        };
        const watch = (
          name: keyof typeof renders,
          slices: WarFormFieldSlice[],
        ) =>
          form.subscribeField(
            'bio',
            () => {
              renders[name]++;
              print();
            },
            { slices },
          );
        watch('first', first);
        watch('dirty', ['dirty']);
        watch('touched', ['touched']);
        form.subscribeField(
          'bio',
          ({ value }) => {
            counter.textContent = `${String(value ?? '').length} characters`;
          },
          { slices: ['value'] },
        );
      },
    });
  },
};

export default example;
