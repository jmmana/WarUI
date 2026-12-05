import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A07-F06',
    title: 'Numbering systems and digits',
    description:
      'The numbering-system attribute formats counts using regional digits (such as arab or deva) while keeping the underlying count property a plain JavaScript number.',
    expectedBehavior:
      'Switch numbering systems to render Latin, Arabic-Indic, Devanagari or Thai digits.',
    controls: [
      choice('system', 'Numbering system', 'arab', ['latn', 'arab', 'deva', 'thai']),
    ],
    render(target, { system }) {
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Messages'],
        ['count', '48'],
        ['numbering-system', String(system)],
      ]);
      target.append(row(doc, el));
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Messages'],
      ['count', '48'],
      ['numbering-system', 'arab'],
    ]),
);
