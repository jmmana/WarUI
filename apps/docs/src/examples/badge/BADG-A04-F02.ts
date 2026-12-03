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
    featureId: 'BADG-A04-F02',
    title: 'Dismissible badge',
    description:
      'The dismissible attribute adds a labelled close button. Activating it, or pressing Delete or Backspace inside the badge, fires a cancelable war-dismiss and then hides the badge. Repeated dismissals do nothing; restore() offers an optional undo.',
    expectedBehavior:
      'Closing the badge hides it and reports "war-dismiss" once. With Undo on, a Restore button brings it back.',
    controls: [check('undo', 'Offer undo', true)],
    render(target, { undo }) {
      const doc = target.ownerDocument;
      const status = output(doc);
      const item = badge(doc, 'Beta', [
        ['variant', 'info'],
        ['dismissible', true],
        ['dismiss-label', 'Remove Beta'],
      ]);
      item.addEventListener('war-dismiss', () => {
        status.textContent = 'war-dismiss received';
      });
      const controls = [item];
      if (undo)
        controls.push(
          action(doc, 'Restore', () => {
            (item as WarBadge).restore();
            status.textContent = 'Restored';
          }),
        );
      target.append(row(doc, ...controls), status);
    },
  },
  (frame) =>
    badgeSource(frame, 'Beta', [
      ['variant', 'info'],
      ['dismissible', true],
      ['dismiss-label', 'Remove Beta'],
    ]),
);
