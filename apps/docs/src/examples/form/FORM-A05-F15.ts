import type { Example } from '../../lib/examples.js';
import {
  demoSources,
  field,
  renderFormDemo,
} from '../../lib/form-model-example.js';

const row = (at: number) => `<div data-war-array="items[${at}]">
${field(`a05f15-item-${at}`, 'Item', `items[${at}].itemName`)}
${field(`a05f15-qty-${at}`, 'Quantity', `items[${at}].quantity`)}
</div>`;

const fields = `${field('a05f15-zip', 'Zip code', 'address.zipCode')}
<fieldset data-war-array="items"><legend>Items</legend>
${row(0)}
${row(1)}
</fieldset>`;

/** The same three fields, as three kinds of server name them. */
const answers: Record<string, Record<string, string>> = {
  dot: {
    'ship_to.zip': 'Unknown zip code',
    'items.1.quantity': 'Must be positive',
    'items.1.item_name': 'Sold out',
    'items.7.quantity': 'That row is gone',
  },
  bracket: {
    'ship_to[zip]': 'Unknown zip code',
    'items[1].quantity': 'Must be positive',
    'items[1][item_name]': 'Sold out',
    'items[7].quantity': 'That row is gone',
  },
  'json-pointer': {
    '/ship_to/zip': 'Unknown zip code',
    '/items/1/quantity': 'Must be positive',
    '/items/1/item_name': 'Sold out',
    '/items/7/quantity': 'That row is gone',
  },
};

const toCamelCase = (path: string): string =>
  path.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase());

const example: Example = {
  featureId: 'FORM-A05-F15',
  title: 'Server paths of rows and nested fields',
  description:
    'Server names in dot, bracket or JSON pointer syntax find the same field; resolveFieldPath() shows how. fieldPathAliases applies first, then serverErrorMapper, which returns another path or null to drop. A message for a row with no field of its own goes to its data-war-array element.',
  expectedBehavior:
    'Each syntax lands on the same inputs, the summary says Row 2, and the row that is gone is reported on the list.',
  element: 'war-form',
  status: 'stable',
  controls: [
    {
      name: 'syntax',
      label: 'Path syntax',
      type: 'select',
      default: 'dot',
      options: Object.keys(answers).map((value) => ({ value, label: value })),
    },
    {
      name: 'alias',
      label: 'Alias (server name=field path)',
      type: 'text',
      default: 'ship_to.zip=address.zipCode',
    },
    {
      name: 'mapper',
      label: 'snake_case to camelCase mapper',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: demoSources(
    fields,
    "form.fieldPathAliases = { 'ship_to.zip': 'address.zipCode' };\nform.serverErrorMapper = (path) => path.replace(/_([a-z])/g, (_, c) => c.toUpperCase());",
  ),
  async render(target, values) {
    const [from = '', to = ''] = String(
      values['alias'] ?? 'ship_to.zip=address.zipCode',
    ).split('=');
    await renderFormDemo(target, {
      fields,
      properties: {
        errorSummary: true,
        fieldPathAliases: from && to ? { [from]: to } : {},
        ...(values['mapper'] !== false && { serverErrorMapper: toCamelCase }),
      },
      panel: (form) => form.getErrors(),
      actions: {
        'Server says': (form) =>
          form.setExternalErrors(
            answers[String(values['syntax'] ?? 'dot')] ?? {},
          ),
      },
    });
  },
};

export default example;
