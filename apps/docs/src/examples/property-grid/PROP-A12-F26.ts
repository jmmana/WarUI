import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const SCHEMA = {
  properties: {
    name: { type: 'string', minLength: 3, pattern: '[a-z-]+' },
    port: { type: 'integer', minimum: 1, maximum: 65535 },
    mode: { enum: ['fast', 'safe'] },
  },
  required: ['name'],
  dependentRequired: { port: ['name'] },
};

const example: Example = {
  featureId: 'PROP-A12-F26',
  title: 'Rules from a JSON Schema',
  description:
    'required, minimum, maximum, pattern, minLength, maxLength and enum of grid.schema become the same rules as hand-written ones. setSchema keeps the rules when the new schema cannot be read, schemaMessageOverrides words them, and sourcePrecedence says who wins over descriptors. Unsupported keywords are reported.',
  expectedBehavior:
    'Editing the schema changes the rules and checks again. The panel lists them and the keywords that are ignored.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'schema',
      label: 'Schema (JSON)',
      type: 'text',
      default: JSON.stringify(SCHEMA),
    },
    {
      name: 'first',
      label: 'Wins over the other',
      type: 'select',
      default: 'schema',
      options: ['schema', 'explicit'].map((value) => ({ label: value, value })),
    },
    { name: 'rules', label: 'Show the rules', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "grid.schemaMessageOverrides = { maximum: 'At most {max}, please' };\ngrid.value = { name: 'api', port: 8080 };\nawait grid.setSchema({\n  properties: { port: { type: 'integer', maximum: 65535 } },\n});",
  ),
  async render(target, values) {
    const { getSchemaDescriptors } =
      await import('@warlockcode/warui/components/property-grid/schema-descriptors');
    let show: (text: string) => void = () => undefined;
    const grid = await renderPropertyGrid(
      target,
      {
        schemaMessageOverrides: { maximum: 'At most {max}, please' },
        // An ignored keyword is only `info`, under the default level.
        diagnosticsLevel: 'info',
        sourcePrecedence: [values['first'] as 'schema' | 'explicit'],
        descriptors: { port: { constraints: { max: 9000 } } },
        value: { name: 'api', port: 8080, mode: 'fast' },
      },
      {
        'war-descriptor-diagnostics': (event) => {
          const { diagnostics } = (
            event as CustomEvent<{ diagnostics: { message: string }[] }>
          ).detail;
          show(diagnostics.map((one) => one.message).join('\n'));
        },
      },
    );
    show = addPanel(target, 'Ignored or wrong', true);
    let schema: unknown = String(values['schema']);
    try {
      schema = JSON.parse(schema as string);
    } catch {
      // Left as text: setSchema refuses it and the rules stay.
    }
    await grid.setSchema(schema);
    if (!values['rules']) return;
    const { descriptors } = getSchemaDescriptors(schema);
    addPanel(
      target,
      'Rules',
    )(
      Object.entries(descriptors)
        .map(
          ([key, one]) =>
            `${key}: ${JSON.stringify({ ...one.constraints, options: one.options })}`,
        )
        .join('\n'),
    );
  },
};

export default example;
