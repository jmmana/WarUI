import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A18-F09',
  title: 'Markdown in help texts',
  description:
    'A safe subset of Markdown: what is turned off stays as written, and no HTML is read.',
  expectedBehavior:
    'Focus width and turn features off: their syntax shows as text. Plain shows the source with its line breaks.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'format',
      label: 'help.format',
      type: 'select',
      options: ['markdown', 'plain'],
      default: 'markdown',
    },
    { name: 'emphasis', label: 'emphasis', type: 'checkbox', default: true },
    { name: 'code', label: 'code', type: 'checkbox', default: true },
    { name: 'lists', label: 'lists', type: 'checkbox', default: true },
    { name: 'links', label: 'links', type: 'checkbox', default: true },
    { name: 'headings', label: 'headings', type: 'checkbox', default: true },
    {
      name: 'codeBlocks',
      label: 'codeBlocks',
      type: 'checkbox',
      default: true,
    },
    { name: 'tables', label: 'tables', type: 'checkbox', default: false },
  ],
  sources: propertyGridSources(
    "grid.help = {\n  format: 'markdown',\n  markdownFeatures: ['emphasis', 'code', 'lists'],\n};",
  ),
  async render(target, values) {
    const names = [
      'emphasis',
      'code',
      'lists',
      'links',
      'headings',
      'codeBlocks',
      'tables',
    ] as const;
    const grid = await renderPropertyGrid(target, {
      help: {
        format: values['format'] === 'plain' ? 'plain' : 'markdown',
        markdownFeatures: names.filter(
          (name) => (values[name] ?? name !== 'tables') === true,
        ),
      },
      descriptors: {
        width: {
          description:
            '# Width\n\nAccepts `px` or `%`. **Default:** *auto*, see [units](https://example.com/units).\n\n- thin\n- thick\n\n```\nwidth: 2px\n```\n\n| Unit | Use |\n|---|---|\n| px | exact |',
        },
      },
      value: { width: 'auto', color: 'red' },
    });
    await grid.focusProperty('width');
  },
};

export default example;
