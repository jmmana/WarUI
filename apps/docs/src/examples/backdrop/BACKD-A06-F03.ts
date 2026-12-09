import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F03',
    title: 'High-contrast theme',
    description:
      'theme="high-contrast" adds a striped pattern, strong borders and thick focus rings, independent of the system mode.',
    expectedBehavior:
      'The dim layer shows a pattern and buttons get bold borders.',
    controls: [check('hc', 'High contrast', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['close-button', 'top-end'],
        ...(v.hc ? ([['theme', 'high-contrast']] as const) : []),
      ]);
      void doc;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['theme', 'high-contrast'],
    ]),
);
