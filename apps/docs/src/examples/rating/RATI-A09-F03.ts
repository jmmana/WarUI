import { actions, newRating } from '../../lib/rating-a09.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A09-F03',
  'Deterministic lifecycle cleanup',
  'Every unmount cleans up observers and listeners, leaving nothing connected or hovered.',
  [],
  [['value', '3']],
  {
    configure: () => [['value', '3']],
    wire: (element, out) => {
      let cycles = 0;
      actions(element, [
        [
          'Mount & Unmount 30 Ratings',
          async () => {
            const all = Array.from({ length: 30 }, () => newRating(element));
            element.parentElement?.append(...all);
            await Promise.all(all.map((rating) => rating.updateComplete));
            for (const rating of all)
              rating.shadowRoot
                ?.querySelector('.item')
                ?.dispatchEvent(
                  new MouseEvent('pointermove', { bubbles: true }),
                );
            for (const rating of all) rating.remove();
            cycles++;
            const stale = all.filter(
              (rating) =>
                rating.isConnected ||
                rating.getAttribute('data-war-hovering') !== 'false',
            ).length;
            out(
              `Cycle ${cycles}: 30 mounted, 30 cleaned up, ${stale} stale (0 leaks expected)`,
            );
          },
        ],
      ]);
      out('Click "Mount & Unmount 30 Ratings"');
    },
  },
);
