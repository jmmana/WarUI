import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F10',
    title: 'Cutout and spotlight',
    description:
      'Leave a hole around a target element. The hole is not dimmed and does not block pointer events, so the target stays clickable.',
    expectedBehavior:
      'The chosen button is highlighted with the chosen shape and padding; the hole follows it when the stage resizes.',
    controls: [
      choice('target', 'Target', 'first', ['first', 'second']),
      choice('shape', 'Shape', 'rounded', ['rect', 'rounded', 'circle']),
      {
        name: 'padding',
        label: 'Padding (px)',
        type: 'number',
        default: 8,
        min: 0,
        max: 40,
      },
    ],
    render(target, { target: which, shape, padding }) {
      const demo = backdropDemo(
        target,
        [
          ['open', true],
          ['spotlight-shape', String(shape)],
          ['spotlight-padding', String(padding)],
        ],
        'Guided step: look at the highlighted button.',
      );
      const doc = target.ownerDocument;
      const buttons = ['First', 'Second'].map((name) => {
        const b = doc.createElement('button');
        b.textContent = name;
        b.style.cssText =
          'position:relative;z-index:2000;margin-inline-end:1rem';
        return b;
      });
      demo.stage.append(...buttons);
      demo.backdrop.spotlight = which === 'second' ? buttons[1] : buttons[0];
      (demo.backdrop as unknown as { refresh(): void }).refresh();
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['spotlight', '#step-1'],
      ['spotlight-shape', 'rounded'],
      ['spotlight-padding', '8'],
    ]),
);
