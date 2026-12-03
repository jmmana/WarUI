import {
  choice,
  divider,
  dividerExample,
  dividerSource,
  host,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A03-F12',
    title: 'Inside flex and grid',
    description:
      'Aligns the divider as a flex or grid child with self-align (start, center, end, stretch).',
    expectedBehavior:
      'The vertical line moves to the chosen side of the row, or stretches to fill it.',
    controls: [
      choice('selfAlign', 'Self-align', 'center', [
        'start',
        'center',
        'end',
        'stretch',
      ]),
    ],
    render(target, { selfAlign }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['orientation', 'vertical'],
        ['length', '50%'],
        ['self-align', String(selfAlign)],
      ]);
      const row = host(
        doc,
        'div',
        {},
        text(doc, 'Left'),
        el,
        text(doc, 'Right'),
      );
      row.style.display = 'flex';
      row.style.gap = 'var(--war-space-sm)';
      row.style.minBlockSize = '4rem';
      target.append(row);
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['orientation', 'vertical'],
      ['self-align', 'center'],
    ]),
);
