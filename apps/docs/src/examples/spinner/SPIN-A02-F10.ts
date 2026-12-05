import {
  choice,
  num,
  panel,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F10',
    title: 'Inline placement with text',
    description:
      'Lets the spinner sit cleanly inside a line of text, aligned to the baseline (or chosen vertical alignment) without expanding the line height.',
    expectedBehavior:
      'The spinner aligns with surrounding text at 1em and keeps line height steady.',
    controls: [
      choice('verticalAlign', 'Vertical align', 'baseline', [
        'baseline',
        'middle',
        'text-top',
        'text-bottom',
        'top',
        'bottom',
      ]),
      num('fontSize', 'Font size (px)', 18, 12, 36),
    ],
    render(target, { verticalAlign, fontSize }) {
      const doc = target.ownerDocument;
      const line = doc.createElement('p');
      line.style.margin = '0';
      line.style.fontSize = `${Number(fontSize)}px`;
      line.style.lineHeight = '1.5';
      line.append(
        spinner(doc, [
          ['inline', true],
          ['vertical-align', String(verticalAlign)],
          ['label', 'Syncing'],
        ]),
        doc.createTextNode('Syncing your recent edits across devices.'),
      );
      target.append(panel(doc, line));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['inline', true],
      ['vertical-align', 'baseline'],
      ['label', 'Syncing'],
    ]),
);
