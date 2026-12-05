import {
  action,
  attrs,
  card,
  check,
  choice,
  num,
  spinner,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A02-F08',
    title: 'Direction and starting phase',
    description:
      'Chooses clockwise (`cw`) or counter-clockwise (`ccw`) rotation, sets a starting angle offset in degrees, and keeps spinners in the same `sync-group` on a shared clock.',
    expectedBehavior:
      'Spinners turn in the chosen direction and remain aligned (or deliberately offset by phase) even when mounted late.',
    controls: [
      choice('direction', 'Direction', 'cw', ['cw', 'ccw']),
      num('phase', 'Phase offset (deg)', 0, 0, 360),
      check('sync', 'Share sync group', true),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const make = (extraPhase = 0) =>
        spinner(doc, [
          ['size', 'md'],
          ['label', 'Synced loader'],
          ...attrs(values, { direction: 'direction' }),
          ['phase', String((Number(values.phase) + extraPhase) % 360)],
          ...(values.sync === true ? ([['sync-group', 'demo-grid']] as const) : []),
        ]);
      const box = card(doc, make(0), make(0), make(0));
      box.append(
        action(doc, 'Mount late spinner', () => {
          box.append(make(0));
        }),
      );
      target.append(box);
    },
  },
  (frame) =>
    spinnerSource(frame, '', [
      ['direction', 'ccw'],
      ['phase', '90'],
      ['sync-group', 'grid'],
      ['label', 'Synced loader'],
    ]),
);
