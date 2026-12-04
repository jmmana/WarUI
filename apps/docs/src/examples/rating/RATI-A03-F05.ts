import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A03-F05',
  'Hover preview cancellation',
  'The preview of star 5 clears on pointer leave and the committed 2 stars return.',
  [],
  [['default-value', '2']],
  {
    configure: () => [['default-value', '2']],
    wire: (element, out) => {
      element.addEventListener('war-hover-change', (event) =>
        out(
          `hover: ${JSON.stringify((event as CustomEvent).detail.hoverValue)}`,
        ),
      );
      const leave = element.ownerDocument.createElement('button');
      leave.type = 'button';
      leave.textContent = 'Leave Rating Area';
      leave.addEventListener('click', () =>
        element.shadowRoot
          ?.querySelector('.base')
          ?.dispatchEvent(new MouseEvent('pointerleave')),
      );
      element.parentElement?.append(leave);
    },
  },
);
