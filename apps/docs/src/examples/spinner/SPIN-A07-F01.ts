import {
  attrs,
  card,
  choice,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A07-F01',
    title: 'Automatic RTL logical placement mirroring',
    description:
      'Mirrors `labelPlacement="start"` and `labelPlacement="end"` automatically in `dir="rtl"` using CSS logical properties so labels sit naturally on the right or left according to reading direction.',
    expectedBehavior:
      'Switching to `rtl` places `end` labels on the left (`inline-end`) and `start` labels on the right (`inline-start`).',
    controls: [
      choice('dir', 'Direction', 'rtl', ['ltr', 'rtl']),
      choice('labelPlacement', 'Label placement', 'end', [
        'end',
        'start',
        'bottom',
        'top',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const rtl = values.dir === 'rtl';
      const el = spinner(doc, [
        ['label', rtl ? 'جاري التحميل...' : 'Loading...'],
        ...attrs(values, {
          dir: 'dir',
          labelPlacement: 'label-placement',
        }),
      ]);
      target.append(card(doc, el));
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['dir', 'rtl'],
      ['label-placement', 'end'],
      ['label', 'جاري التحميل...'],
    ]),
);
