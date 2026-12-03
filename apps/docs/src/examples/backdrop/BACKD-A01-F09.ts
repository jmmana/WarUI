import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F09',
    title: 'Delay before showing',
    description:
      'Wait before showing so quick tasks do not flash a backdrop, and keep it for a minimum time once it appears.',
    expectedBehavior:
      'A quick task (shorter than the delay) shows nothing; a slow task shows the backdrop for at least the minimum time.',
    controls: [
      {
        name: 'delay',
        label: 'Delay (ms)',
        type: 'number',
        default: 300,
        min: 0,
        max: 2000,
      },
      {
        name: 'min',
        label: 'Minimum visible (ms)',
        type: 'number',
        default: 600,
        min: 0,
        max: 3000,
      },
      {
        name: 'task',
        label: 'Task length (ms)',
        type: 'number',
        default: 100,
        min: 0,
        max: 3000,
      },
    ],
    render(target, { delay, min, task }) {
      const demo = backdropDemo(
        target,
        [
          ['delay', String(delay)],
          ['min-duration', String(min)],
        ],
        'Content behind the backdrop',
        false,
      );
      demo.button.textContent = `Run a ${task} ms task`;
      demo.button.addEventListener('click', () => {
        void demo.backdrop.show();
        setTimeout(() => void demo.backdrop.hide(), Number(task));
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['delay', '300'],
      ['min-duration', '600'],
    ]),
);
