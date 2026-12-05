import {
  attrs,
  card,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A06-F08',
    title: 'Label placement modes',
    description:
      'Positions visible loading labels relative to the indicator (`bottom`, `end`, `top`, `start`) with configurable `--war-spinner-gap` spacing and automatic RTL mirroring.',
    expectedBehavior:
      'Changing label text, placement, or gap updates layout alignment cleanly without distorting indicator proportions.',
    controls: [
      { name: 'label', label: 'Label', type: 'text', default: 'Loading analytics...' },
      choice('labelPlacement', 'Label placement', 'bottom', ['bottom', 'end', 'top', 'start']),
      num('gap', 'Gap (px)', 8, 4, 24),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const el = spinner(doc, [
        ['label', String(values.label ?? '')],
        ['label-gap', `${Number(values.gap)}px`],
        ...attrs(values, { labelPlacement: 'labelPlacement' }),
      ]);
      target.append(card(doc, el));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['label', 'Loading analytics...'],
      ['label-placement', 'end'],
      ['label-gap', '12px'],
    ]),
);
