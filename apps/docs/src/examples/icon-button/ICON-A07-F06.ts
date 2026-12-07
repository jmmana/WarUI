import {
  check,
  choice,
  iconButton,
  iconButtonExample,
  iconButtonSource,
  number,
  readout,
  row,
} from '../../lib/icon-button-example.js';
import { parseIconButtonNumber } from '@warlockcode/warui';

export default iconButtonExample(
  {
    featureId: 'ICON-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'numbering-system shows the badge in Arabic-Indic or Devanagari digits while the value stays a plain number; parseIconButtonNumber() normalises typed digits.',
    expectedBehavior: 'Digits change and values stay plain.',
    controls: [
      choice('system', 'Digit system', 'arab', [
        'latn',
        'arab',
        'deva',
        'beng',
      ]),
    ],
    render(target, v) {
      void check;
      void choice;
      void number;
      void readout;
      const doc = target.ownerDocument;
      const btn = iconButton(doc, 'Inbox', [
        ['icon', 'bell'],
        ['badge', '2026'],
        ['locale', 'en'],
        ['numbering-system', String(v.system)],
      ]);
      const log = readout(
        doc,
        `plain value: ${parseIconButtonNumber('\u0662\u0660\u0662\u0666')}`,
      );
      target.append(row(doc, btn), log);
    },
  },
  (frame) =>
    iconButtonSource(frame, '', [
      ['label', 'Inbox'],
      ['icon', 'bell'],
      ['badge', '1234'],
      ['numbering-system', 'arab'],
    ]),
);
