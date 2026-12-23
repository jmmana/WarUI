import { shallowEqual } from '@warlockcode/warui/components/form/exports';
import type { Example } from './examples.js';
import { demoSources, field, renderFormDemo } from './form-model-example.js';

const fields = `${field('a01f16-country', 'Country', 'country')}
${field('a01f16-weight', 'Weight (kg)', 'weight', 'type="number"')}
${field('a01f16-note', 'Note', 'note')}`;

const EQUALITY = {
  strict: Object.is,
  shallow: shallowEqual,
  custom: (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b),
};

/** The demo, waiting for its function to be complete before it is an example. */
const demo: Pick<Example, 'controls' | 'sources' | 'render'> = {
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
    "form.subscribe(\n  (state) => ({ country: state.values.country, weight: state.values.weight }),\n  (slice) => quote(slice),\n  shallowEqual,\n);",
  ),
  async render(target, values) {
    const isSame = EQUALITY[String(values['equality'] ?? 'shallow') as keyof typeof EQUALITY];
    let count = 0;
    let slice = {};
    await renderFormDemo(target, {
      fields,
      panel: () => ({ notifications: count, slice }),
      setup: (form) => {
        form.subscribe(
          (state) => ({ country: state.values['country'], weight: state.values['weight'] }),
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

export default demo;
