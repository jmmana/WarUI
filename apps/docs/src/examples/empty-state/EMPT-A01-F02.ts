import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A01-F02',
  'Illustration slot',
  'Choose whether the decorative slotted illustration is visible.',
  {
    name: 'visible',
    label: 'Show illustration',
    type: 'checkbox',
    default: true,
  },
  { title: 'No items' },
  '<span slot="image" aria-hidden="true">◇</span>',
  (element, value) => {
    const art = element.querySelector<HTMLElement>('[slot=image]');
    if (art) art.hidden = value !== true;
  },
);
