import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a12f10-name', 'Name', 'name', 'value="  Ana  "')}
${field('a12f10-age', 'Age', 'age', 'value="7"')}
<button type="submit">Save profile</button>`;

const example: Example = {
  featureId: 'FORM-A12-F10',
  title: 'Transform values before submit',
  description:
    '`transformValues` and then each step of `transformPipeline` turn the values into what the handler gets. They work on a copy, so the form keeps what was typed; `context.rawValues` has it too. A step may be async, and one that throws fails the submit.',
  expectedBehavior:
    'Save: the sent name has no spaces around it and the age is a number. The fields do not change.',
  element: 'war-form',
  status: 'stable',
  controls: [
    { name: 'trim', label: 'Trim step', type: 'checkbox', default: true },
    { name: 'number', label: 'Number step', type: 'checkbox', default: true },
  ],
  sources: demoSources(
    fields,
    'form.transformPipeline = [(values) => ({ ...values, name: values.name.trim() })];\nform.onSubmit = (values, { rawValues }) => save(values);',
  ),
  async render(target, values) {
    let sent: unknown = null;
    let raw: unknown = null;
    await renderFormDemo(target, {
      fields,
      properties: {
        transformPipeline: [
          ...(values['trim'] === false
            ? []
            : [
                (all: Record<string, unknown>) => ({
                  ...all,
                  name: String(all['name']).trim(),
                }),
              ]),
          ...(values['number'] === false
            ? []
            : [
                (all: Record<string, unknown>) => ({
                  ...all,
                  age: Number(all['age']),
                }),
              ]),
        ],
        onSubmit: (payload, context) => {
          sent = payload;
          raw = context.rawValues;
        },
      },
      panel: () => ({ sent, raw }),
    });
  },
};

export default example;
