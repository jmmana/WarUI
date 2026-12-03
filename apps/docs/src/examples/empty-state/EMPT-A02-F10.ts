import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A02-F10',
  'Responsive behaviour',
  'Change the container width and see actions stack in narrow layouts.',
  {
    name: 'width',
    label: 'Container width',
    type: 'number',
    default: 280,
    min: 120,
    max: 650,
  },
  {
    type: 'first-use',
    responsive: '',
    layout: 'horizontal',
    illustration: 'no-data',
  },
  '',
  (element, value) => {
    element.style.inlineSize = `${Number(value)}px`;
    element.style.maxInlineSize = '100%';
  },
);
