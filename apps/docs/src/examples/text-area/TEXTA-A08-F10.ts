import {
  check,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A08-F10',
    title: 'Custom templates and slots',
    description:
      'Replaces labels, tooltips, and empty states with custom markup via named slots (`slot="label"`, `slot="tooltip"`, `slot="empty"`) while keeping defaults when empty.',
    expectedBehavior:
      'Toggling custom slots replaces the default label, tooltip, and empty state without altering editing behavior.',
    controls: [check('useSlots', 'Use custom slots', true)],
    render(target, { useSlots }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, '', [
        ['label', useSlots ? '' : 'Default label'],
        ['placeholder', useSlots ? '' : 'Default placeholder'],
        ['tooltip', useSlots ? '' : 'Default tooltip'],
      ]);
      if (useSlots) {
        const lbl = doc.createElement('span');
        lbl.slot = 'label';
        lbl.textContent = 'Custom slotted label';

        const tip = doc.createElement('span');
        tip.slot = 'tooltip';
        tip.textContent = 'Custom rich tooltip slot';

        const empty = doc.createElement('span');
        empty.slot = 'empty';
        empty.textContent = 'Custom empty state — start typing…';

        el.append(lbl, tip, empty);
      }
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Custom slotted label'],
      ['placeholder', 'Type here'],
    ]),
);
