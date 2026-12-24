import type { Example } from '../../lib/examples.js';
import {
  renderPropertyGrid,
  propertyGridSources,
  addPanel,
} from '../../lib/property-grid-example.js';

const example: Example = {
  featureId: 'PROP-A05-F14',
  title: 'Pinned properties',
  description:
    'sorting.pinned keeps properties on top of the grid, or of their category, in any order. With allowUserPinning a row menu pins and unpins.',
  expectedBehavior:
    'Name stays on top. Right click a row, or press Shift+F10 or the Menu key, to pin or unpin it.',
  element: 'war-property-grid',
  status: 'stable',
  controls: [
    {
      name: 'scope',
      label: 'sorting.pinScope',
      type: 'select',
      default: 'grid',
      options: [
        { value: 'grid', label: 'grid' },
        { value: 'category', label: 'category' },
      ],
    },
    {
      name: 'allow',
      label: 'sorting.allowUserPinning',
      type: 'checkbox',
      default: true,
    },
    {
      name: 'mode',
      label: 'sortMode',
      type: 'select',
      default: 'declaration',
      options: [
        { value: 'declaration', label: 'declaration' },
        { value: 'alphabetical', label: 'alphabetical' },
      ],
    },
  ],
  sources: propertyGridSources(
    "grid.sorting = { pinned: ['name'], pinScope: 'grid', allowUserPinning: true };\ngrid.addEventListener('war-pin-change', (e) => console.log(e.detail));",
  ),
  async render(target, values) {
    let show: (text: string) => void = () => {};
    await renderPropertyGrid(
      target,
      {
        sortMode: values['mode'] as 'declaration' | 'alphabetical',
        sorting: {
          pinned: ['name'],
          pinScope: values['scope'] as 'grid' | 'category',
          allowUserPinning: Boolean(values['allow']),
        },
        descriptors: {
          width: { category: 'Size' },
          height: { category: 'Size' },
          color: { category: 'Look' },
          name: { category: 'Look' },
        },
        value: { width: 120, height: 40, color: 'red', name: 'box' },
      },
      {
        'war-pin-change': (event) =>
          show(JSON.stringify((event as CustomEvent).detail)),
      },
    );
    show = addPanel(target, 'Pin changes', true);
  },
};

export default example;
