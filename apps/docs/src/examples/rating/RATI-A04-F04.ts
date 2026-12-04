import { check } from '../../lib/element-example.js';
import { ratingExample } from '../../lib/rating-example.js';

export default ratingExample(
  'RATI-A04-F04',
  'Locked ratings ignore input',
  'value remains 3 and the war-change counter stays 0 while locked or disabled.',
  [check('readonly', 'readonly', true), check('disabled', 'disabled')],
  [
    ['value', '3'],
    ['readonly', true],
  ],
  {
    configure: (values) => [
      ['value', '3'],
      ...(values.readonly ? ([['readonly', true]] as const) : []),
      ...(values.disabled ? ([['disabled', true]] as const) : []),
    ],
    wire: (element, out) => {
      let count = 0;
      const report = () =>
        out(
          `value: ${(element as HTMLElement & { value: number }).value}, war-change count: ${count}`,
        );
      element.addEventListener('war-change', () => {
        count += 1;
        report();
      });
      report();
    },
  },
);
