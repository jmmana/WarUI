import {
  action,
  badge,
  badgeExample,
  badgeSource,
  choice,
  output,
  row,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A04-F03',
    title: 'Mark as read on interaction',
    description:
      'clear-on states the rule explicitly: click or focus on the host (the parent element), or the badge becoming visible. The count is cleared once, however often the event repeats, and war-change reports the reason.',
    expectedBehavior:
      'With "click", opening the Inbox button clears its count to 0. "Add 3 unread" raises the count again. "none" never clears.',
    controls: [
      choice('rule', 'clear-on', 'click', ['click', 'focus', 'visible', 'none']),
    ],
    render(target, { rule }) {
      const doc = target.ownerDocument;
      const status = output(doc);
      const item = badge(doc, '', [
        ['value', '5'],
        ['variant', 'danger'],
        ['standalone', true],
        ['clear-on', String(rule)],
        ['label', 'unread'],
      ]) as WarBadge;
      item.addEventListener('war-change', (event) => {
        const { value, previous, reason } = (event as CustomEvent).detail;
        status.textContent = `war-change: ${previous} → ${value} (${reason})`;
      });
      const host = doc.createElement('war-button');
      host.setAttribute('variant', 'secondary');
      host.append('Inbox', item);
      target.append(
        row(
          doc,
          host,
          action(doc, 'Add 3 unread', () => item.increment(3)),
        ),
        status,
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '5'],
      ['variant', 'danger'],
      ['clear-on', 'click'],
      ['label', 'unread'],
    ]),
);
