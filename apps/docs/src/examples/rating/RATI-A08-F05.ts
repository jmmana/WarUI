import { ratingButtons, ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A08-F05',
  'Blazor parameters and OnChange',
  'Blazor parameters and change callbacks execute cleanly with proper disposal.',
  [],
  [
    ['allow-half', true],
    ['default-value', '4'],
  ],
  {
    configure: () => [
      ['allow-half', true],
      ['default-value', '4'],
    ],
    wire: (element, out) => {
      const log: string[] = [];
      const rating = element as HTMLElement & {
        clear(): void;
        getValue(): number;
      };
      element.addEventListener('war-change', () => {
        log.push(`OnChange(${rating.getValue()})`);
        out(`Value=${rating.getValue()} | ${log.slice(-3).join(' > ')}`);
      });
      ratingButtons(element, [['Reset Rating', () => rating.clear()]]);
      out('Value=4 | Max=5 | AllowHalf=true | ReadOnly=false');
    },
  },
);
