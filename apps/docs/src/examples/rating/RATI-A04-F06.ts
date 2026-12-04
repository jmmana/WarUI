import { check, choice } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F06',
  'Flex and grid layouts',
  'Aligns cleanly inside flex and grid containers without layout breakage.',
  [
    choice('size', 'size', 'md', ['sm', 'md', 'lg']),
    check('label', 'show-label', true),
  ],
  [
    ['value', '4'],
    ['size', 'md'],
    ['show-label', true],
  ],
  {
    configure: (values) => [
      ['value', '4'],
      ['size', String(values.size)],
      ...(values.label ? ([['show-label', true]] as const) : []),
    ],
    wire: (element) => {
      const doc = element.ownerDocument;
      const parent = element.parentElement;
      if (!parent) return;
      const flex = doc.createElement('div');
      flex.style.cssText = 'display:flex;gap:8px;align-items:center';
      const grid = doc.createElement('div');
      grid.style.cssText =
        'display:grid;grid-template-columns:minmax(0,1fr);inline-size:160px';
      const clone = element.cloneNode(true) as HTMLElement;
      flex.append(element);
      grid.append(clone);
      parent.prepend(flex, grid);
    },
  },
);
