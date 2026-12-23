import type { Example } from '../../lib/examples.js';
import {
  addButton,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const keys = (category: string, names: string) =>
  names.split(' ').map((key) => ({ key, ...(category && { category }) }));

const example: Example = {
  featureId: 'PROP-A02-F03',
  title: 'Categories',
  description:
    'Descriptors with a category go under collapsible headings; the rest under defaultCategory.',
  expectedBehavior:
    'Each heading shows how many rows it has. Categories are case-sensitive. Without grouping the list keeps the order of the descriptors.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    { name: 'group', label: 'Group', type: 'checkbox', default: true },
    { name: 'fallback', label: 'Default category', type: 'text', default: '' },
  ],
  sources: propertyGridSources(
    "grid.descriptors = [\n  { key: 'font', category: 'Appearance' },\n  { key: 'required', category: 'Behaviour' },\n  { key: 'id' },\n];\ngrid.defaultCategory = 'Misc';\nawait grid.collapseCategory('Behaviour');",
  ),
  async render(target, values) {
    const descriptors = [
      ...keys('Appearance', 'font size color border'),
      ...keys('Behaviour', 'required autofocus readonly'),
      ...keys('Data', 'name value pattern'),
      ...keys('Accessibility', 'title hint'),
      ...keys('', 'id version'),
    ];
    const grid = await renderPropertyGrid(target, {
      descriptors,
      groupByCategory: Boolean(values['group']),
      defaultCategory: String(values['fallback']) || undefined,
      value: Object.fromEntries(descriptors.map(({ key }) => [key, key])),
    });
    const names = ['Appearance', 'Behaviour', 'Data', 'Accessibility', 'Misc'];
    addButton(target, 'Collapse all', () =>
      names.forEach((name) => void grid.collapseCategory(name)),
    );
    addButton(target, 'Expand all', () =>
      names.forEach((name) => void grid.expandCategory(name)),
    );
  },
};

export default example;
