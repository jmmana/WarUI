import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F11',
    title: 'Progress over multiple steps',
    description:
      'steps lists the stages as data and step marks the current one.',
    expectedBehavior: 'The current stage is highlighted as step changes.',
    controls: [
      {
        name: 'step',
        label: 'Step',
        type: 'number',
        default: 1,
        min: 0,
        max: 2,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['steps', 'Upload,Process,Save'],
        ['step', String(v.step)],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['steps', 'Upload,Process,Save'],
      ['step', '1'],
    ]),
);
