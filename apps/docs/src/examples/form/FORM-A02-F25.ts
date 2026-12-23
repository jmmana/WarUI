import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const fields = `${field('a02f25-name', 'Name', 'name')}
${field('a02f25-price', 'Price', 'price')}
${field('a02f25-volume', 'Volume slider', 'volume', 'type="range"')}
${field('a02f25-volume-n', 'Volume number', 'volume', 'type="number"')}
<div data-panel></div>`;

const example: Example = {
  featureId: 'FORM-A02-F25',
  title: 'Field registry inspector',
  description:
    'getFieldRegistry() gives read-only copies of every field: path, binding, mode, transforms, unmount policy and state. new WarFormDevPanel(form, container) shows them in a table; it ships only when a page imports it, writes nothing and sends nothing.',
  expectedBehavior:
    'The table follows the form; hovering or focusing a row outlines its inputs; Escape closes it.',
  element: 'war-form',
  status: 'stable',
  controls: [],
  sources: demoSources(
    fields,
    "const { WarFormDevPanel } = await import(\n  '@warlockcode/warui/components/form/form-dev-panel'\n);\nconst panel = new WarFormDevPanel(form, container);",
  ),
  async render(target, values) {
    void values;
    const { WarFormDevPanel } =
      await import('@warlockcode/warui/components/form/form-dev-panel');
    await renderFormDemo(target, {
      fields,
      properties: {
        fields: { price: { valueAsNumber: true, unmountPolicy: 'remove' } },
      },
      panel: (form) => form.getValues(),
      setup: (form) => {
        new WarFormDevPanel(form, form.querySelector('[data-panel]')!);
      },
    });
  },
};

export default example;
