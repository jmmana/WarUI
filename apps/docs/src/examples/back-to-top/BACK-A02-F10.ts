import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F10',
    title: 'Scroll to bottom companion',
    description: 'A mirrored button that goes to the end.',
    expectedBehavior:
      'The button shows while far from the bottom and scrolls to the end; the arrow points down.',
    controls: [choice('dir', 'Direction', 'down', ['up', 'down'])],
    render(target, { dir }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['scroll-direction', String(dir)],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['scroll-direction', 'down'],
    ]),
);
