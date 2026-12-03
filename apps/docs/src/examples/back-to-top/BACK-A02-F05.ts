import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A02-F05',
    title: 'Interrupt on user input',
    description:
      'Scrolling, touching or pressing a scroll key stops the animation.',
    expectedBehavior:
      'Wheel or press an arrow key during the slow animation: it stops and the status line says interrupted.',
    controls: [check('interruptible', 'Interruptible', true)],
    render(target, { interruptible }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['duration-ms', '4000'],
        ['interruptible', interruptible === true ? 'true' : 'false'],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['container', '#panel'],
      ['duration-ms', '4000'],
      ['interruptible', 'true'],
    ]),
);
