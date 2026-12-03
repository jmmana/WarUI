import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F08',
    title: 'Transition styles',
    description:
      'Fade, scale or slide the backdrop in and out with a duration and easing. Under reduced motion it appears instantly; interrupting a transition reverses it safely.',
    expectedBehavior:
      'Toggle the backdrop to see the chosen transition; double-clicking quickly never leaves it stuck.',
    controls: [
      choice('transition', 'Transition', 'fade', [
        'fade',
        'scale',
        'slide',
        'none',
      ]),
      {
        name: 'duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 400,
        min: 0,
        max: 2000,
      },
    ],
    render(target, { transition, duration }) {
      backdropDemo(target, [
        ['transition', String(transition)],
        ['duration', String(duration)],
        ['easing', 'ease-in-out'],
      ]);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['transition', 'scale'],
      ['duration', '400'],
      ['easing', 'ease-in-out'],
    ]),
);
