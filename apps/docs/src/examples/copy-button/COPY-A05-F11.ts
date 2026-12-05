import {
  choice,
  copyButtonExample,
  copyButtonSource,
  plainButton,
  stage,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A05-F11',
    title: 'Touch and magnification',
    description:
      'Maintains 44px minimum touch targets with touch-targets and wraps labels gracefully up to 400% zoom without clipping or horizontal overflow.',
    expectedBehavior:
      'Increase zoom and change size: the button stays within its container without clipping or horizontal scrolling.',
    controls: [
      choice('zoom', 'Zoom (%)', '200', ['100', '200', '400']),
      choice('size', 'Size', 'md', ['xs', 'sm', 'md', 'lg', 'xl']),
    ],
    render(target, state) {
      const box = stage(
        target,
        'div',
        '',
        `max-width:20rem;border:1px dashed currentColor;padding:0.5rem;font-size:${Number(state.zoom)}%`,
      );
      plainButton(box, 'Copy configuration', [
        ['value', 'magnification-safe'],
        ['touch-targets', true],
        ['size', String(state.size)],
      ]);
    },
  },
  (frame) =>
    copyButtonSource(frame, 'Copy configuration', [
      ['value', 'magnification-safe'],
      ['touch-targets', true],
      ['size', 'md'],
    ]),
);
