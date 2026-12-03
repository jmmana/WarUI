import { emptyStateExample } from '../../lib/empty-state-example.js';

export default emptyStateExample(
  'EMPT-A02-F02',
  'Inline layout',
  'Change the width of the card to see the message wrap within it.',
  {
    name: 'width',
    label: 'Card width',
    type: 'number',
    default: 280,
    min: 120,
    max: 500,
  },
  { type: 'no-results', variant: 'inline' },
  '',
  (element, value) => {
    element.style.inlineSize = `${Number(value)}px`;
    element.style.maxInlineSize = '100%';
  },
);
