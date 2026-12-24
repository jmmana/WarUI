import type { Example } from '../../lib/examples.js';
import {
  addButton,
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A02-F26',
  title: 'Export and import of descriptors',
  description:
    'exportDescriptors writes the merged descriptors as WarUI JSON and exportAsJsonSchema as draft 2020-12, with the same order every time. Functions are left out and listed; dates are marked so that they come back as dates.',
  expectedBehavior:
    'The output is shown, and re-importing it draws a second grid with the same rows.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'format',
      label: 'Format',
      type: 'select',
      default: 'warui',
      options: [
        { label: 'WarUI JSON', value: 'warui' },
        { label: 'JSON Schema', value: 'schema' },
      ],
    },
    { name: 'extensions', label: 'x-war-*', type: 'checkbox', default: true },
  ],
  sources: propertyGridSources(
    "import { exportDescriptors } from '@warlockcode/warui/components/property-grid/export-descriptors';\nimport { importDescriptors } from '@warlockcode/warui/components/property-grid/import-descriptors';\n\nconst { output, warnings } = exportDescriptors(grid);\nimportDescriptors(otherGrid, JSON.stringify(output));",
  ),
  async render(target, values) {
    const value = () => ({ width: 120, height: 40, title: 'Box' });
    const grid = await renderPropertyGrid(target, {
      descriptors: {
        width: {
          label: 'Width',
          category: 'Size',
          constraints: { min: 1, max: 500 },
          validate: () => '',
        },
        height: { label: 'Height', category: 'Size' },
        title: { label: 'Title', category: 'Text' },
      },
      value: value(),
    });
    const { exportDescriptors } =
      await import('@warlockcode/warui/components/property-grid/export-descriptors');
    const { exportAsJsonSchema } =
      await import('@warlockcode/warui/components/property-grid/export-json-schema');
    const { importDescriptors } =
      await import('@warlockcode/warui/components/property-grid/import-descriptors');
    const { output, warnings } =
      values['format'] === 'schema'
        ? exportAsJsonSchema(grid, {
            extensions: Boolean(values['extensions']),
          })
        : exportDescriptors(grid);
    const text = JSON.stringify(output, null, 1);
    addButton(target, 'Re-import into a second grid', () => {
      const second = target.ownerDocument.createElement('war-property-grid');
      second.setAttribute('label', 'Imported');
      second.value = value();
      importDescriptors(second, text);
      target.append(second);
    });
    addButton(target, 'Copy exported descriptors', () =>
      target.ownerDocument.defaultView?.navigator.clipboard
        ?.writeText(text)
        .catch(() => undefined),
    );
    addPanel(target, 'Export')(text);
    // The code view can be reached and scrolled with the keyboard.
    const code = target.querySelector<HTMLElement>('pre[aria-label="Export"]')!;
    code.tabIndex = 0;
    code.setAttribute('role', 'textbox');
    code.setAttribute('aria-readonly', 'true');
    code.setAttribute('aria-multiline', 'true');
    addPanel(target, 'Warnings')(warnings.join('\n'));
  },
};

export default example;
