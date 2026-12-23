import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const RANGE = field(
  'a02f16-range',
  'Volume slider',
  'volume',
  'type="range" aria-controls="a02f16-number"',
);
const NUMBER = field(
  'a02f16-number',
  'Volume number',
  'volume',
  'type="number" min="0" max="100" aria-controls="a02f16-range"',
);

const example: Example = {
  featureId: 'FORM-A02-F16',
  title: 'Shared paths',
  description:
    'Several inputs may take one path: they show one value and count as one field. getFieldElements() lists them. Mixing control types, or a second element with shared: false, warns in development.',
  expectedBehavior:
    'The slider moves the number and the number moves the slider; setValue moves all.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'third', label: 'A third input', type: 'checkbox', default: false },
    {
      name: 'registry',
      label: 'Show the elements',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    `${RANGE}\n${NUMBER}`,
    "form.initialValues = { volume: 50 };\nform.getFieldElements('volume'); // [range, number]",
  ),
  async render(target, values) {
    const third =
      values['third'] === true
        ? field('a02f16-text', 'Volume text', 'volume', 'inputmode="numeric"')
        : '';
    await renderFormDemo(target, {
      fields: `${RANGE}\n${NUMBER}\n${third}`,
      properties: { initialValues: { volume: 50 } },
      actions: { 'Set 80': (form) => form.setValue('volume', 80) },
      panel: (form) => ({
        values: form.getValues(),
        dirty: form.dirtyFields,
        ...(values['registry'] !== false && {
          elements: form
            .getFieldElements('volume')
            .map((element) => element.id),
        }),
      }),
    });
  },
};

export default example;
