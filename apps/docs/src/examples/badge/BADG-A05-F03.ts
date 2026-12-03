import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  readout,
  row,
} from '../../lib/badge-example.js';

type Focusable = HTMLElement & { updateComplete: Promise<boolean> };

export default badgeExample(
  {
    featureId: 'BADG-A05-F03',
    title: 'Focus management',
    description:
      'A badge with a tooltip is a single tab stop and focus() lands on the badge itself. The focus ring is always drawn (the focus-visible token ring, system Highlight in forced colours). Removing the tooltip closes it and drops the tab stop; Tab is never intercepted, so there is no keyboard trap.',
    expectedBehavior:
      'The tracker shows where focus lands after each action.',
    controls: [
      choice('action', 'Action', 'focus', ['focus', 'remove tooltip', 'tab away']),
    ],
    async render(target, { action }) {
      const doc = target.ownerDocument;
      const first = badge(doc, '', [
        ['text', '1'],
        ['tooltip', 'First badge'],
      ]) as Focusable;
      const second = badge(doc, '', [
        ['text', '2'],
        ['tooltip', 'Second badge'],
      ]) as Focusable;
      const tracker = readout(doc, 'focus: none');
      target.append(row(doc, first, second), tracker);
      for (const [name, el] of [['first', first], ['second', second]] as const) {
        el.addEventListener('focusin', () => {
          tracker.textContent = `focus: ${name} badge`;
        });
        el.addEventListener('focusout', () => {
          tracker.textContent = 'focus: left the badge';
        });
      }
      await Promise.all([first.updateComplete, second.updateComplete]);
      first.focus();
      if (action === 'remove tooltip') {
        first.removeAttribute('tooltip');
        await first.updateComplete;
        tracker.textContent += ' (tooltip removed: no longer a tab stop)';
      } else if (action === 'tab away') {
        second.focus();
      }
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '1'],
      ['tooltip', 'First badge'],
    ]),
);
