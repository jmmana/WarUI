import {
  action,
  badge,
  badgeExample,
  badgeSource,
  number,
  output,
  row,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A04-F05',
    title: 'Counter increment API',
    description:
      'increment(), decrement() and reset() change the value and emit war-change with the new and previous value. The count never drops below 0 and is capped at max, shown as "max+". Invalid amounts are ignored.',
    expectedBehavior:
      'Each button changes the count and reports war-change. At the maximum the badge reads "10+" and stays there; below 0 it stays at 0.',
    controls: [number('max', 'Maximum', 10, 1, 99)],
    render(target, { max }) {
      const doc = target.ownerDocument;
      const status = output(doc);
      const item = badge(doc, '', [
        ['value', '0'],
        ['max', String(max)],
        ['variant', 'primary'],
        ['label', 'items'],
      ]) as WarBadge;
      item.addEventListener('war-change', (event) => {
        const { value, previous, reason } = (event as CustomEvent).detail;
        status.textContent = `war-change: ${previous} → ${value} (${reason})`;
      });
      target.append(
        row(
          doc,
          item,
          action(doc, '+1', () => item.increment()),
          action(doc, '−1', () => item.decrement()),
          action(doc, 'Reset', () => item.reset()),
        ),
        status,
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '0'],
      ['max', '10'],
      ['variant', 'primary'],
      ['label', 'items'],
    ]),
);
