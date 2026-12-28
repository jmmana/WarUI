import type { Example } from '../../lib/examples.js';
import {
  addPanel,
  propertyGridSources,
  renderPropertyGrid,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A15-F07',
  title: 'Badges and reset per category',
  description:
    'showCategoryBadges counts the changed properties of each category; its button and resetCategory put them back.',
  expectedBehavior:
    'Resetting one category clears its badge, leaves the others and logs one war-category-reset.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'categoryBadgeMode',
      label: 'categoryBadgeMode',
      type: 'select',
      default: 'nonDefault',
      options: [
        { value: 'nonDefault', label: 'nonDefault' },
        { value: 'both', label: 'both' },
        { value: 'dirty', label: 'dirty' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.showCategoryBadges = true;\nawait grid.resetCategory('Typography');",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    await renderPropertyGrid(
      target,
      {
        showCategoryBadges: true,
        categoryBadgeMode: values['categoryBadgeMode'] as 'both',
        value: { size: 14, weight: 700, padding: 12, gap: 8 },
        descriptors: {
          size: { type: 'number', category: 'Typography', defaultValue: 12 },
          weight: { type: 'number', category: 'Typography', defaultValue: 400 },
          padding: { type: 'number', category: 'Layout', defaultValue: 8 },
          gap: { type: 'number', category: 'Layout', defaultValue: 8 },
        },
      },
      {
        'war-category-reset': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    show = addPanel(target, 'Events', true);
  },
};

export default example;
