import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A03-F10',
    title: 'Success and completion state',
    description:
      'succeed() shows a check mark for success-duration milliseconds and then hides.',
    expectedBehavior: 'Press Complete to see the check, then it hides.',
    controls: [
      {
        name: 'success-duration',
        label: 'Duration (ms)',
        type: 'number',
        default: 900,
        min: 200,
        max: 5000,
      },
    ],
    render(target, v) {
      void v;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['success-duration', String(v['success-duration'])],
      ]);
      const done = target.ownerDocument.createElement('button');
      done.textContent = 'Complete';
      done.style.cssText = 'position:relative;z-index:2000';
      done.addEventListener(
        'click',
        () =>
          void (
            demo.backdrop as unknown as { succeed(): Promise<boolean> }
          ).succeed(),
      );
      demo.stage.append(done);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['success-duration', '900'],
    ]),
);
