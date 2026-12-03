import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  choice,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F03',
    title: 'Inline versus fixed',
    description: 'Pin the button to the viewport or keep it in the flow.',
    expectedBehavior:
      'Fixed pins the button to the corner; inline keeps it where it sits in the content, such as a footer.',
    controls: [choice('mode', 'Mode', 'fixed', ['fixed', 'inline'])],
    render(target, { mode }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['mode', String(mode)],
      ]);
      target.append(root);
    },
  },
  (frame) => backToTopSource(frame, '', [['mode', 'inline']]),
);
