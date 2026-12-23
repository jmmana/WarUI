import { shallowEqual } from '@warlockcode/warui/components/form/exports';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a01f16-country', 'Country', 'country')}
${field('a01f16-weight', 'Weight (kg)', 'weight', 'type="number"')}
${field('a01f16-note', 'Note', 'note')}`;

const EQUALITY = {
  strict: Object.is,
  shallow: shallowEqual,
  custom: (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b),
};

const example: Example = {
  featureId: 'FORM-A01-F16',
  title: 'Selector subscriptions',
  description:
    'subscribe(selector, listener, equalityFn) tells of one slice only; React has useFormSelector(ref, selector, equalityFn). Use shallowEqual when the selector builds a new object, or every change counts.',
  expectedBehavior:
    'Editing the note leaves the counter alone; editing the country or the weight counts.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'equality',
      label: 'Equality',
      type: 'select',
      default: 'shallow',
      options: Object.keys(EQUALITY).map((value) => ({ value, label: value })),
    },
  ],
  sources: demoSources(
    fields,
    'form.subscribe(\n  (state) => ({ country: state.values.country, weight: state.values.weight }),\n  (slice) => quote(slice),\n  shallowEqual,\n);',
  ),
  async render(target, values) {
    const isSame =
      EQUALITY[
        String(values['equality'] ?? 'shallow') as keyof typeof EQUALITY
      ];
    let count = 0;
    let slice = {};
    await renderFormDemo(target, {
      fields,
      panel: () => ({ notifications: count, slice }),
      setup: (form) => {
        form.subscribe(
          (state) => ({
            country: state.values['country'],
            weight: state.values['weight'],
          }),
          (next) => {
            count++;
            slice = next;
          },
          isSame,
        );
      },
    });
  },
};

export default example;
