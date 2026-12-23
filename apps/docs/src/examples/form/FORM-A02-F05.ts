import { normalizePath } from '@warlockcode/warui/components/form/form-path';
import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const createRows = (style: string): string =>
  [0, 1, 2]
    .map((row) => {
      const path = (key: string) =>
        style === 'dot' ? `items.${row}.${key}` : `items[${row}].${key}`;
      return `${field(`a02f05-qty-${row}`, `Quantity, row ${row + 1}`, path('qty'))}
${field(`a02f05-price-${row}`, `Price, row ${row + 1}`, path('price'))}`;
    })
    .join('\n');

const example: Example = {
  featureId: 'FORM-A02-F05',
  title: 'Brackets and array indices',
  description:
    'items[0].qty and items.0.qty are one field. Numbers make arrays unless numericSegmentsCreateArrays is false; quoted keys such as a["b c"] work. normalizePath() gives the one spelling.',
  expectedBehavior:
    'Both styles build the same items array; the button shows the canonical form of the typed path.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'style',
      label: 'Path style',
      type: 'select',
      default: 'bracket',
      options: ['bracket', 'dot'].map((value) => ({ value, label: value })),
    },
    {
      name: 'arrays',
      label: 'numericSegmentsCreateArrays',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'path',
      label: 'Path to normalize',
      type: 'text',
      default: "a['b c'].0",
    },
  ],
  sources: demoSources(
    createRows('bracket'),
    "normalizePath('items.0.qty'); // 'items[0].qty'",
  ),
  async render(target, values) {
    await renderFormDemo(target, {
      fields: createRows(String(values['style'] ?? 'bracket')),
      properties: {
        numericSegmentsCreateArrays: values['arrays'] !== false,
      },
      actions: {
        Normalize: (_form, say) =>
          say(
            normalizePath(String(values['path'] ?? "a['b c'].0")) ??
              'not a usable path',
          ),
      },
      panel: (form) => form.getValues(),
    });
  },
};

export default example;
