import { ratingExample } from '../../lib/rating-example.js';
export default ratingExample(
  'RATI-A01-F07',
  'Hover preview',
  'Hovering previews a candidate value and war-hover-change reports it, null on leave.',
  [],
  [['default-value', '2']],
  {
    configure: () => [['default-value', '2']],
    wire(element, out) {
      element.addEventListener('war-hover-change', (event) =>
        out(
          `hover: ${String((event as CustomEvent<{ hoverValue: number | null }>).detail.hoverValue)}`,
        ),
      );
    },
  },
);
