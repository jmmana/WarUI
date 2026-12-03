import {
  badge,
  badgeExample,
  badgeSource,
  check,
  readout,
  row,
} from '../../lib/badge-example.js';

type Alt = HTMLElement & {
  updateComplete: Promise<boolean>;
  keyboardAlternatives: readonly { pointer: string; keys: readonly string[]; label: string }[];
};

export default badgeExample(
  {
    featureId: 'BADG-A05-F07',
    title: 'Pointer-free alternatives',
    description:
      'Hovering for details has a keyboard alternative: focus the badge or press Enter or Space; Escape dismisses. keyboardAlternatives lists each pointer action with its keys and a label, and the steps are announced through the polite live region. Nothing needs precise pointing.',
    expectedBehavior:
      'With the pointer disabled every action is still possible from the keyboard.',
    controls: [check('pointerDisabled', 'Pointer disabled', true)],
    async render(target, { pointerDisabled }) {
      const doc = target.ownerDocument;
      const el = badge(doc, '', [
        ['text', '3'],
        ['tooltip', 'Unread messages'],
        ['announce', true],
      ]) as Alt;
      el.style.pointerEvents = pointerDisabled ? 'none' : 'auto';
      const list = readout(doc);
      target.append(row(doc, el), list);
      await el.updateComplete;
      list.textContent = el.keyboardAlternatives
        .map((item) => `${item.pointer}: ${item.keys.join(' / ')} - ${item.label}`)
        .join('\n');
      el.focus();
    },
  },
  (frame) =>
    badgeSource(frame, '', [
      ['text', '3'],
      ['tooltip', 'Unread messages'],
      ['announce', true],
    ]),
);
