import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F09',
    title: 'Progress ring',
    description:
      'progress (0 to 100) draws a ring around the FAB; indeterminate shows a rotating arc. The value is exposed as the description.',
    expectedBehavior:
      'Moving the value redraws the ring; indeterminate ignores the value.',
    controls: [
      {
        name: 'progress',
        label: 'Progress',
        type: 'number',
        default: 40,
        min: 0,
        max: 100,
      },
      check('indeterminate', 'Indeterminate'),
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Upload'],
        ['progress', String(values.progress)],
        ...(values.indeterminate
          ? ([['indeterminate', true]] as [string, true][])
          : []),
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Upload'],
      ['progress', '40'],
    ]),
);
