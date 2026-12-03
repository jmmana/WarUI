import {
  badge,
  badgeExample,
  badgeSource,
  choice,
  row,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'The tooltip attribute adds details with role="tooltip", linked by aria-describedby so they are available to assistive technology without hovering. They open on focus (show-on-focus) and on hover, stay open while the pointer is over the badge or the tooltip, and Escape dismisses them.',
    expectedBehavior:
      'With "focus" the details appear when the badge gains focus; with "key only" they appear on Enter or Space. Hover always shows them.',
    controls: [choice('trigger', 'Trigger', 'focus', ['focus', 'key only'])],
    async render(target, { trigger }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '3'],
        ['tooltip', 'You have 3 unread messages. Press Escape to dismiss this.'],
      ]) as HTMLElement & { showOnFocus: boolean; updateComplete: Promise<boolean> };
      el.showOnFocus = trigger === 'focus';
      target.append(row(doc, el));
      await el.updateComplete;
      el.focus();
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['tooltip', 'You have 3 unread messages.'],
      ['show-on-focus', true],
    ]),
);
