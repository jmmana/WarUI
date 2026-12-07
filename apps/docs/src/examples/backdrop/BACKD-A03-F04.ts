import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F04',
    title: 'Cancel button during long tasks',
    description:
      'cancel-after reveals a Cancel button after that many milliseconds and fires war-cancel.',
    expectedBehavior:
      'After the delay a Cancel button appears; clicking it fires war-cancel.',
    controls: [
      {
        name: 'cancel-after',
        label: 'Cancel after (ms)',
        type: 'number',
        default: 1500,
        min: 200,
        max: 10000,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Working'],
        ['cancel-after', String(v['cancel-after'])],
      ]);
      demo.backdrop.addEventListener('war-cancel', () => {
        demo.status.textContent = 'war-cancel fired';
        void demo.backdrop.hide();
      });
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['cancel-after', '1500'],
    ]),
);
