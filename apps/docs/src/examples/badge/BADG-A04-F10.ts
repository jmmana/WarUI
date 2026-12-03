import {
  action,
  badge,
  badgeExample,
  badgeSource,
  check,
  output,
  row,
} from '../../lib/badge-example.js';
import type { WarBadge } from '@warlockcode/warui';

export default badgeExample(
  {
    featureId: 'BADG-A04-F10',
    title: 'Persistence of seen state',
    description:
      'persist-key remembers what was marked as read in localStorage under the host key and subtracts it when the page loads again. Storage is optional: blocked storage, unknown schemas or private mode never break the badge. Nothing leaves the device.',
    expectedBehavior:
      'After "Mark as read" and "Reload", the badge stays at 0 for the same total. "Forget" removes the stored state so the full count returns.',
    controls: [check('extra', 'Reload with 2 new items', false)],
    render(target, { extra }) {
      const doc = target.ownerDocument;
      const status = output(doc);
      const slot = doc.createElement('span');
      const total = extra ? '7' : '5';
      const mount = (): WarBadge => {
        const item = badge(doc, '', [
          ['value', total],
          ['variant', 'danger'],
          ['persist-key', 'warui-docs-badge-demo'],
          ['label', 'unread'],
        ]) as WarBadge;
        slot.replaceChildren(item);
        return item;
      };
      let current = mount();
      target.append(
        row(
          doc,
          slot,
          action(doc, 'Mark as read', () => {
            current.clear();
            status.textContent = 'Saved as seen';
          }),
          action(doc, 'Reload', () => {
            current = mount();
            status.textContent = 'Reloaded from storage';
          }),
          action(doc, 'Forget', () => {
            current.resetSeen();
            status.textContent = 'Seen state removed';
          }),
        ),
        status,
      );
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['value', '5'],
      ['variant', 'danger'],
      ['persist-key', 'inbox'],
      ['label', 'unread'],
    ]),
);
