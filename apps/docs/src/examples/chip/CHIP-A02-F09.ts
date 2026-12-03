import {
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F09',
    title: 'Edit chip in place',
    description:
      'With editable, double clicking a chip, or pressing Enter or F2 on it, turns it into a text field. Enter or leaving the field commits the change (war-edit); Escape restores the original. An empty text or a duplicate (under the reject rule) restores the original with feedback.',
    expectedBehavior:
      'Double click "design", rename it and press Enter; press Escape instead to cancel; clear the text and commit to see it restored.',
    controls: [],
    render(target) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Topics'],
        ['editable', true],
        ['value', 'design,research,support'],
      ]);
      target.append(el);
      logEvents(target, el, ['war-edit']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Topics'],
      ['editable', true],
    ]),
);
