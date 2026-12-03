import {
  backToTopDemo,
  backToTopExample,
  backToTopSource,
  check,
} from '../../lib/back-to-top-example.js';

export default backToTopExample(
  {
    featureId: 'BACK-A03-F08',
    title: 'Reading progress with percent',
    description: 'Show the percentage read and announce milestones.',
    expectedBehavior:
      'The percentage appears inside the button; screen readers hear 25, 50, 75 and 100 percent politely. Turn the announcements off with the toggle.',
    controls: [check('announce', 'Announce milestones', true)],
    render(target, { announce }) {
      const { root } = backToTopDemo(target.ownerDocument, [
        ['threshold', '40'],
        ['show-percent', true],
        ['announce-milestones', announce === true ? 'true' : 'false'],
      ]);
      target.append(root);
    },
  },
  (frame) =>
    backToTopSource(frame, '', [
      ['show-percent', true],
      ['progress', true],
    ]),
);
