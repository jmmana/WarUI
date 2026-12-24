import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A01-F11',
  title: 'Value converters',
  description:
    'descriptor.converter formats the stored value and parses the typed text: cents as a price, a ratio as a percent.',
  expectedBehavior:
    'Typing 20.50 stores 2050. Text that cannot be parsed shows an error and leaves the value.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'converters',
      label: 'Enable converters',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'locale',
      label: 'locale',
      type: 'select',
      default: 'en-US',
      options: [
        { value: 'en-US', label: 'en-US' },
        { value: 'es-CO', label: 'es-CO' },
      ],
    },
  ],
  sources: propertyGridSources(
    'grid.descriptors = {\n  priceCents: {\n    converter: {\n      format: (cents) => (cents / 100).toFixed(2),\n      parse: (text) => Math.round(Number(text) * 100),\n    },\n  },\n};',
  ),
  async render(target, values) {
    let show = (_: string) => {};
    const number = (text: string) =>
      Number(text.replace(',', '.').replace('%', ''));
    const format = (value: number, digits: number) =>
      new Intl.NumberFormat(String(values['locale']), {
        minimumFractionDigits: digits,
        useGrouping: false,
      }).format(value);
    const descriptors = {
      priceCents: {
        converter: {
          format: (cents: unknown) => format(Number(cents) / 100, 2),
          parse: (text: string) => Math.round(number(text) * 100),
        },
      },
      launch: {
        converter: {
          format: (date: unknown) => (date as Date).toISOString().slice(0, 10),
          parse: (text: string) => {
            const date = new Date(`${text}T00:00:00Z`);
            if (Number.isNaN(date.getTime())) throw new Error('Use YYYY-MM-DD');
            return date;
          },
        },
      },
      ratio: {
        converter: {
          format: (ratio: unknown) => `${format(Number(ratio) * 100, 0)}%`,
          parse: (text: string) => number(text) / 100,
        },
      },
    };
    const grid = await renderPropertyGrid(target, {
      descriptors: values['converters'] ? descriptors : {},
      value: {
        priceCents: 1999,
        launch: new Date('2026-03-01T00:00:00Z'),
        ratio: 0.25,
      },
      onParseError: ({ message }) => show(`onParseError: ${message}`),
      onPropertyChange: () => show(JSON.stringify(grid.getValue())),
    });
    show = addPanel(target, 'Model');
  },
};

export default example;
