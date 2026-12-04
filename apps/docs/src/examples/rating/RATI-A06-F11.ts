import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A06-F11',
  'Hover preview state',
  'Previews hovered value while keeping committed value unchanged until clicked.',
  [],
  [
    ['default-value', '2'],
    ['allow-half', true],
  ],
  {
    configure: () => [
      ['default-value', '2'],
      ['allow-half', true],
    ],
    wire: (element, out) => {
      const rating = element as HTMLElement & { value: number };
      const show = (hover: number | null) =>
        out(
          `Committed: ${rating.value} | Hover preview: ${hover ?? 'none'}`,
        );
      element.addEventListener('war-hover-change', (event) =>
        show((event as CustomEvent<{ hoverValue: number | null }>).detail.hoverValue),
      );
      show(null);
    },
  },
);
