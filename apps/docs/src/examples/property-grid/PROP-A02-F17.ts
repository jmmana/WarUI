import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const SCHEMA = {
  type: 'object',
  required: ['url'],
  properties: {
    url: { type: 'string', format: 'uri', title: 'Webhook URL' },
    events: { type: 'array', items: { enum: ['push', 'tag', 'release'] } },
    retries: {
      type: 'integer',
      title: 'Retries',
      description: 'Calls repeated after a failure.',
      minimum: 0,
      maximum: 10,
      'x-war-category': 'Delivery',
    },
    secret: { type: 'string', writeOnly: true },
    id: { type: 'string', readOnly: true, $anchor: 'id' },
  },
};

const example: Example = {
  featureId: 'PROP-A02-F17',
  title: 'JSON Schema as the descriptors',
  description:
    'A JSON Schema (draft 2020-12, core and validation) gives the descriptors: title and description become the label and the help, so write them for people. getSchemaDescriptors lists the same mapping and its diagnostics without a grid.',
  expectedBehavior:
    'Editing the schema changes the rows. secret is a password field, id is locked and unsupported keywords are listed.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'schema',
      label: 'Your schema (JSON)',
      type: 'text',
      default: '',
    },
    {
      name: 'required',
      label: 'Use required',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'extensions',
      label: 'Use x-war-*',
      type: 'checkbox',
      default: true,
    },
  ],
  sources: propertyGridSources(
    "grid.schema = {\n  type: 'object',\n  required: ['url'],\n  properties: {\n    url: { type: 'string', format: 'uri', title: 'Webhook URL' },\n    retries: { type: 'integer', minimum: 0, maximum: 10 },\n  },\n};\ngrid.value = { url: '', retries: 3 };",
  ),
  async render(target, values) {
    const read = () => {
      try {
        return JSON.parse(String(values['schema'])) as object;
      } catch {
        return SCHEMA;
      }
    };
    let show: (text: string) => void = () => undefined;
    await renderPropertyGrid(
      target,
      {
        schema: read(),
        schemaOptions: {
          requiredAsConstraint: Boolean(values['required']),
          extensions: Boolean(values['extensions']),
        },
        diagnosticsLevel: 'info',
        value: {
          url: 'https://example.com/hook',
          events: ['push'],
          retries: 3,
          secret: 'hidden',
          id: 'wh-1',
        },
      },
      {
        'war-descriptor-diagnostics': (event) =>
          show(
            (
              event as CustomEvent<{
                diagnostics: { code: string; path: string }[];
              }>
            ).detail.diagnostics
              .map(({ code, path }) => `${code} ${path}`)
              .join('\n'),
          ),
      },
    );
    show = addPanel(target, 'Schema diagnostics', true);
    const { getSchemaDescriptors } =
      await import('@warlockcode/warui/components/property-grid/schema-descriptors');
    show(
      getSchemaDescriptors(read())
        .diagnostics.map(({ code, path }) => `${code} ${path}`)
        .join('\n'),
    );
  },
};

export default example;
