import {
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F12',
    title: 'Clear all',
    description:
      'The clearable attribute shows a "Clear all (n)" button with the chip count; the clear() method does the same from code. The cancelable war-clear event carries every removed value, so an app can confirm first or offer its own undo. Nothing happens on an empty or read-only field.',
    expectedBehavior:
      'Press "Clear all (4)": all chips go, the count is announced and focus returns to the input. The button disappears when the list is empty.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Labels'],
        ['clearable', true],
        ['value', 'bug,feature,docs,question'],
      ]);
      target.append(el);
      logEvents(target, el, ['war-clear']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Labels'],
      ['clearable', true],
    ]),
);
