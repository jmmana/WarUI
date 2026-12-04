import {
  check,
  chipInput,
  chipInputExample,
  chipInputSourceWith,
  logEvents,
} from '../../lib/chip-example.js';

export default chipInputExample(
  {
    featureId: 'CHIP-A02-F06',
    title: 'Paste multiple values',
    description:
      'Pasting text that contains a separator or a line break creates one chip per value. Duplicates and entries over the max limit are skipped and reported in the war-paste event and in the feedback line. At most 1000 pasted values are processed. Set split-paste="false" to paste plain text.',
    expectedBehavior:
      'Paste "a, b, c, a, d, e" into the field: chips a, b, c, d appear and the duplicate is reported; with a limit of 4 the rest is reported as over the limit.',
    controls: [check('limited', 'Limit to 4 chips')],
    render(target, { limited }) {
      const doc = target.ownerDocument;
      const el = chipInput(doc, '', [
        ['label', 'Recipients'],
        ['placeholder', 'Paste a list'],
        ...(limited ? ([['max', '4']] as [string, string][]) : []),
      ]);
      target.append(el);
      logEvents(target, el, ['war-paste']);
    },
  },
  (frame) =>
    chipInputSourceWith(frame, [
      ['label', 'Recipients'],
      ['split-paste', 'true'],
      ['max', '4'],
    ]),
);
