import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F11',
    title: 'Shadow, border and elevation',
    description: 'Lift the button above busy backgrounds.',
    expectedBehavior:
      'A higher elevation draws a deeper shadow; forced colours replace it with a plain border.',
    controls: [
      choice('elevation', 'Elevation', '2', ['0', '1', '2', '3', '4', '5']),
    ],
    render(target, { elevation }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['elevation', String(elevation)],
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['elevation', '3']]),
);
