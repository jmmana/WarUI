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
    featureId: 'BADG-A04-F09',
    title: 'Data-driven badge list',
    description:
      'items renders one badge per entry of an array. Entries are keyed (key, or the index; duplicates get a derived key) so updates reuse the existing nodes. Hidden entries are skipped, invalid entries are ignored with a development warning, and an empty or non-array value shows the normal badge.',
    expectedBehavior:
      'Changing the count rebuilds the list; "Add first" prepends an item without recreating the others.',
    controls: [number('count', 'Items', 4, 0, 200)],
    render(target, { count }) {
      const doc = target.ownerDocument;
      const item = badge(doc, '', [['label', 'Tags']]) as WarBadge;
      const total = Math.max(0, Math.min(200, Number(count)));
      let next = total;
      let items = Array.from({ length: total }, (_, i) => ({
        key: `i${i}`,
        text: `Tag ${i + 1}`,
        variant: i % 2 === 0 ? 'info' : 'success',
      }));
      item.items = items;
      target.append(
        row(
          doc,
          item,
          action(doc, 'Add first', () => {
            next += 1;
            items = [
              { key: `i${next}`, text: `Tag ${next}`, variant: 'warning' },
              ...items,
            ];
            item.items = items;
          }),
        ),
      );
    },
  },
  () =>
    `const badge = document.querySelector('war-badge');\nbadge.items = [\n  { key: 'a', text: 'New', variant: 'info' },\n  { key: 'b', value: 4 },\n];`,
);
