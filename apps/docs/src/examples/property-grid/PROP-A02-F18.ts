import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

/** One channel: the value that names it and the field it needs. */
const channel = (name: string, title: string, key: string) => ({
  title,
  properties: {
    channel: { const: name },
    [key]: { type: 'string', title: key === 'subject' ? 'Subject' : 'Sender' },
  },
});

const schema = (ref: string) => ({
  $defs: {
    address: {
      properties: {
        street: { type: 'string', title: 'Street' },
        city: { type: 'string', title: 'City' },
      },
    },
  },
  properties: {
    name: { type: 'string', title: 'Name' },
    phone: { type: 'string', title: 'Phone' },
    home: { title: 'Home', $ref: ref },
  },
  oneOf: [
    channel('email', 'By email', 'subject'),
    channel('sms', 'By text message', 'sender'),
  ],
  if: { properties: { channel: { const: 'sms' } }, required: ['channel'] },
  then: { required: ['phone'] },
});

const example: Example = {
  featureId: 'PROP-A02-F18',
  title: 'Composed JSON Schemas',
  description:
    'Local $ref and $defs, allOf, oneOf, anyOf and if/then/else. The branches get a selector; switching keeps what both have and asks before removing the rest. Another document is only read through schemaOptions.refResolver: nothing is fetched.',
  expectedBehavior:
    'Choosing sms shows Sender and makes Phone required. With a subject written, the grid asks before removing it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'strategy',
      label: 'Branches are named by',
      type: 'select',
      default: 'const',
      options: ['const', 'title', 'index'].map((value) => ({
        label: value,
        value,
      })),
    },
    {
      name: 'external',
      label: 'External $ref through a resolver',
      type: 'boolean',
    },
    {
      name: 'schema',
      label: 'Schema (JSON)',
      type: 'text',
      default: '',
    },
  ],
  sources: propertyGridSources(
    "grid.schema = {\n  properties: { name: { type: 'string' }, phone: { type: 'string' } },\n  oneOf: [\n    { properties: { channel: { const: 'email' }, subject: {} } },\n    { properties: { channel: { const: 'sms' }, sender: {} } },\n  ],\n  if: { properties: { channel: { const: 'sms' } } },\n  then: { required: ['phone'] },\n};\ngrid.value = { channel: 'email', name: 'Ana', subject: 'Hello' };",
  ),
  async render(target, values) {
    const external = Boolean(values['external']);
    const ref = external ? 'https://example.com/address' : '#/$defs/address';
    const written = String(values['schema'] ?? '').trim();
    let given: unknown = schema(ref);
    let wrong = '';
    if (written) {
      try {
        given = JSON.parse(written);
      } catch (error) {
        wrong = String(error);
      }
    }
    let show: (text: string) => void = () => undefined;
    await renderPropertyGrid(
      target,
      {
        schema: given as object,
        schemaOptions: {
          variantSelector: values['strategy'] as 'const' | 'title' | 'index',
          // Stands in for a server: the other document is at hand.
          ...(external && { refResolver: () => schema('').$defs.address }),
        },
        value: {
          channel: 'email',
          name: 'Ana',
          phone: '',
          subject: 'Hello',
          home: { street: 'Calle 10', city: 'Medellín' },
        },
      },
      {
        'war-variant-change': (event) => {
          const { detail } = event as CustomEvent<{
            from: string;
            to: string;
          }>;
          show(`Switched from ${detail.from} to ${detail.to}`);
        },
      },
    );
    show = addPanel(target, 'Branches', true);
    if (wrong) show(wrong);
  },
};

export default example;
