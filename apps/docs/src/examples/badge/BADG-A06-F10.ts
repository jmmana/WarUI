import {
  badge,
  badgeExample,
  badgeSource,
  check,
  region,
} from '../../lib/badge-example.js';

export default badgeExample(
  {
    featureId: 'BADG-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots replace each text area with your own markup while behaviour stays the same: the default slot (text), icon, tooltip (shown on hover and focus, dismissed with Escape, announced through aria-describedby) and empty (shown instead of the dot). Without slot content the defaults remain and the accessible name is unchanged.',
    expectedBehavior:
      'The custom content replaces the default; turning it off restores the defaults.',
    controls: [
      check('tooltip', 'Custom tooltip', true),
      check('empty', 'Custom empty content', true),
    ],
    api: [
      { kind: 'slot', name: 'tooltip', description: 'Tooltip content.' },
      { kind: 'slot', name: 'empty', description: 'Content of an empty badge.' },
    ],
    render(target, { tooltip, empty }) {
      const doc = target.ownerDocument;
      const withTip = badge(doc, '9', [['variant', 'danger'], ['tabindex', '0']]);
      if (tooltip) {
        const tip = doc.createElement('span');
        tip.slot = 'tooltip';
        tip.textContent = '9 unread messages, 2 mention you';
        withTip.append(tip);
      }
      const blank = badge(doc, '', [['variant', 'primary'], ['label', 'No items']]);
      if (empty) {
        const mark = doc.createElement('span');
        mark.slot = 'empty';
        mark.textContent = 'None';
        blank.append(mark);
      }
      target.append(region(doc, undefined, withTip, blank));
    },
  },
  (frame) =>
    badgeSource(frame, '9<span slot="tooltip">9 unread messages</span>', [
      ['variant', 'danger'],
    ]),
);
