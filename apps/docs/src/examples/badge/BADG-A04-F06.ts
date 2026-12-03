import {
  action,
  badge,
  badgeExample,
  badgeSource,
  number,
  row,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A04-F06',
    title: 'Live updates from the host',
    description:
      'Set value from outside at any rate: the same element updates in place without flicker. With live, screen readers are told politely and only about the settled value, so a burst of updates is coalesced into one announcement.',
    expectedBehavior:
      'Changing the count updates the badge at once. "Simulate burst" raises it five times quickly and a screen reader announces only the final value.',
    controls: [number('count', 'Count', 3, 0, 500)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const item = badge(doc, '', [
        ['value', String(count)],
        ['variant', 'danger'],
        ['live', true],
        ['label', 'unread messages'],
      ]) as WarBadge;
      target.append(
        row(
          doc,
          item,
          action(doc, 'Simulate burst', () => {
            for (let step = 1; step <= 5; step += 1)
              setTimeout(() => {
                item.value = (item.value ?? 0) + 1;
              }, step * 80);
          }),
        ),
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '3'],
      ['variant', 'danger'],
      ['live', true],
      ['label', 'unread messages'],
    ]),
);
