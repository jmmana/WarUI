import {
  badge,
  badgeExample,
  badgeSource,
  check,
  number,
  preformatted,
  region,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A05-F06',
    title: 'Item-level semantics',
    description:
      'Every badge of an items list is a listitem with its own accessible name (label, text or value), aria-posinset and aria-setsize, plus selected and disabled state. Hidden items leave the set, so positions stay consecutive. itemStates returns the same data for inspection.',
    expectedBehavior:
      'The inspector lists name, position and state of every item and updates as controls change.',
    controls: [
      number('count', 'Items', 3, 1, 12),
      check('hideSecond', 'Hide the second item', false),
      check('selectFirst', 'Select the first item', true),
    ],
    api: [
      {
        kind: 'property',
        name: 'items',
        type: 'WarBadgeItem[]',
        description: 'Badge list.',
      },
      {
        kind: 'property',
        name: 'itemStates',
        type: 'WarBadgeItemState[]',
        description:
          'Name, value, position, size and state of each visible item.',
      },
      {
        kind: 'attribute',
        name: 'aria-posinset / aria-setsize',
        description: 'Set on each listitem.',
      },
    ],
    render(target, { count, hideSecond, selectFirst }) {
      const doc = target.ownerDocument;
      const item = badge(doc, '', [['label', 'Notifications']]) as WarBadge;
      item.items = Array.from(
        { length: Math.max(1, Number(count)) },
        (_, i) => ({
          key: `n${i}`,
          text: String(i + 1),
          label: `${i + 1} new notifications`,
          selected: Boolean(selectFirst) && i === 0,
          hidden: Boolean(hideSecond) && i === 1,
        }),
      );
      const inspector = preformatted(
        doc,
        item.itemStates
          .map(
            (s) =>
              `${s.position}/${s.size} ${s.name}${s.state ? ` (${s.state})` : ''}`,
          )
          .join('\n'),
      );
      target.append(region(doc, undefined, item), inspector);
    },
  },
  () =>
    `badge.items = [\n  { text: '1', label: '1 new notification', selected: true },\n  { text: '2', label: '2 new notifications' },\n];\nbadge.itemStates; // [{ name, position, size, state, ... }]`,
);
