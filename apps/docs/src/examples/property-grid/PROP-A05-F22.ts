import type { Example } from '../../lib/examples.js';
import {
  propertyGridSources,
  renderPropertyGrid,
  addButton,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F22',
  title: 'Announcing the order',
  description:
    'sorting.announce says each new order in a polite live region; sorting.announcement changes the message.',
  expectedBehavior:
    'After a change a screen reader hears the mode, the direction and the number of categories, once.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'announce',
      label: 'sorting.announce',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'message',
      label: 'announcement',
      type: 'select',
      default: 'default',
      options: [
        { value: 'default', label: 'default' },
        { value: 'custom', label: 'custom' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sorting = { announce: true, announcement: '{mode} / {direction} / {groupCount}' };\ngrid.sortMode = 'alphabetical';",
  ),
  async render(target, values) {
    const grid = await renderPropertyGrid(target, {
      toolbar: true,
      sorting: {
        announce: Boolean(values['announce']),
        ...(values['message'] === 'custom' && {
          announcement: '{mode} / {direction} / {groupCount}',
        }),
      },
      descriptors: [
        { key: 'width', category: 'Size' },
        { key: 'color', category: 'Look' },
      ],
      value: { width: 1, color: 'red' },
    });
    const show = addPanel(target, 'Live region');
    addButton(target, 'Sort by name', () => (grid.sortMode = 'alphabetical'));
    const region = () =>
      target.ownerDocument.querySelector('[data-war-live-region="polite"]');
    new MutationObserver(() => show(region()?.textContent ?? '')).observe(
      region()!,
      { childList: true, characterData: true, subtree: true },
    );
  },
};

export default example;
