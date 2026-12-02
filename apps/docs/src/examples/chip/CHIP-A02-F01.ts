import {
  check,
  chip,
  chipExample,
  chipSource,
  logEvents,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A02-F01',
    title: 'Removable chip',
    description:
      'The removable attribute shows a remove button on any chip. Activating it raises a cancelable war-remove event; unless the event is cancelled the chip animates away and leaves the DOM (war-removed). Disabled chips keep the button inert and read-only chips hide it.',
    expectedBehavior:
      'Clicking the x on Ada or Grace removes the chip and logs the event; with Disabled checked the buttons do nothing; Cancel removal keeps the chip.',
    controls: [
      check('disabled', 'Disabled'),
      check('cancel', 'Cancel removal'),
    ],
    render(target, { disabled, cancel }) {
      const doc = target.ownerDocument;
      const chips = ['Ada', 'Grace', 'Linus'].map((label) => {
        const el = chip(doc, '', [
          ['label', label],
          ['removable', true],
          ...(disabled ? ([['disabled', true]] as [string, true][]) : []),
        ]);
        el.addEventListener('war-remove', (event) => {
          if (cancel) event.preventDefault();
        });
        return el;
      });
      const box = row(doc, ...chips);
      target.append(box);
      logEvents(target, box, ['war-remove', 'war-removed']);
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Ada'],
      ['removable', true],
    ]),
);
