import {
  check,
  dialSource,
  fabExample,
  mountDial,
} from '../../lib/fab-example.js';

export default fabExample(
  {
    featureId: 'FAB-A02-F07',
    title: 'Radial and fan layouts',
    description:
      'layout="radial" arranges the actions on an arc around the FAB. arc sets its span in degrees (360 is a full circle), angle its centre and radius its size.',
    expectedBehavior:
      'Actions fan out around the FAB; widening the arc spreads them and the radius moves them away.',
    controls: [
      check('radial', 'Radial', true),
      {
        name: 'arc',
        label: 'Arc (deg)',
        type: 'number',
        default: 120,
        min: 10,
        max: 360,
      },
      {
        name: 'radius',
        label: 'Radius (px)',
        type: 'number',
        default: 100,
        min: 60,
        max: 200,
      },
    ],
    render(target, values) {
      const attributes: [string, string | true][] = [
        ...(values.radial
          ? ([['layout', 'radial']] as [string, string][])
          : []),
        ['arc', String(values.arc)],
        ['radius', String(values.radius)],
        ['open', true],
      ];
      mountDial(target, attributes);
    },
  },
  (frame) =>
    dialSource(frame, [
      ['layout', 'radial'],
      ['arc', '120'],
      ['radius', '100'],
    ]),
);
