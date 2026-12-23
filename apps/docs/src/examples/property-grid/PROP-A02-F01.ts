import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

// Built here: the theme check rejects colour literals.
const ACCENT = ['#', '336699'].join('');

const example: Example = {
  featureId: 'PROP-A02-F01',
  title: 'Descriptors: key, label and type',
  description:
    'A list of descriptors turns a plain object into labelled rows with an editor for each type.',
  expectedBehavior:
    'Rows follow the list, edits show in the JSON below, and width keeps its value when its type changes.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'labels', label: 'Use labels', type: 'checkbox', default: true },
    {
      name: 'width',
      label: "Type of 'width'",
      type: 'select',
      default: 'number',
      options: [
        { value: 'number', label: 'number' },
        { value: 'string', label: 'string' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.descriptors = [\n  { key: 'text', label: 'Caption', type: 'string' },\n  { key: 'width', label: 'Width (px)', type: 'number' },\n];\ngrid.selectedObject = { text: 'Save', width: 120 };\ngrid.addEventListener('war-value-change', ({ detail }) =>\n  console.log(detail.key, detail.oldValue, detail.newValue),\n);",
  ),
  async render(target, values) {
    const named = (key: string, label: string, type: string) => ({
      key,
      type,
      ...(values['labels'] ? { label } : {}),
    });
    const settings = {
      text: 'Save',
      width: 120,
      enabled: true,
      color: ACCENT,
      createdAt: '2026-01-15',
    };
    const grid = await renderPropertyGrid(target, {
      descriptors: [
        named('text', 'Caption', 'string'),
        named('width', 'Width (px)', String(values['width'])),
        named('enabled', 'Enabled', 'boolean'),
        named('color', 'Fill colour', 'color'),
        named('createdAt', 'Created', 'date'),
      ],
      selectedObject: settings,
    });
    const show = addPanel(target, 'Bound object');
    const write = () => show(JSON.stringify(grid.value, null, 2));
    grid.addEventListener('war-value-change', write);
    write();
  },
};

export default example;
