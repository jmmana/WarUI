import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  withReadout,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Inbox', [['badge', '48'], ['value', '48']]],
  ['Archive', [['data-number', '125'], ['value', '125']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'The numbering-system attribute renders native digits (such as Arabic-Indic or Devanagari) while keeping underlying button values and selection events as plain numbers.',
    expectedBehavior:
      'Switch numbering systems to display regional digits while the selected value readout stays plain.',
    controls: [
      choice('system', 'Numbering system', 'arab', [
        'latn',
        'arab',
        'deva',
        'thai',
      ]),
    ],
    render(target, { system }) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Counts'],
        ['mode', 'single'],
        ['default-value', '48'],
        ['badge-max', '999'],
        ['numbering-system', String(system)],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Counts'],
      ['mode', 'single'],
      ['default-value', '48'],
      ['badge-max', '999'],
      ['numbering-system', 'arab'],
    ]),
);
