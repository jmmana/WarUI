import {
  check,
  choice,
  fab,
  fabExample,
  fabSource,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A01-F06',
    title: 'Elevation and pressed states',
    description:
      'elevation 0 to 3 sets the resting shadow; hover raises one level and press lowers one. Transitions are disabled under reduced motion.',
    expectedBehavior: 'Hovering raises the shadow and pressing lowers it.',
    controls: [
      {
        name: 'elevation',
        label: 'Elevation',
        type: 'number',
        default: 2,
        min: 0,
        max: 3,
      },
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ['icon', '+'],
        ['label', 'Create'],
        ['elevation', String(values.elevation)],
      ];
      target.append(fab(target.ownerDocument, '', attributes));
    },
  },
  (frame) =>
    fabSource(frame, '', [
      ['icon', '+'],
      ['label', 'Create'],
      ['elevation', '2'],
    ]),
);
