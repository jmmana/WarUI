import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F10',
    title: 'Custom templates and slots',
    description:
      'Named slots (spinner, message, error, success) replace the defaults; empty slots keep the built-in content.',
    expectedBehavior: 'Your own spinner replaces the default one.',
    controls: [check('custom', 'Custom spinner', true)],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
      ]);
      void doc;
      if (v.custom) {
        const mine = doc.createElement('span');
        mine.slot = 'spinner';
        mine.textContent = '\u29D7';
        mine.style.fontSize = '2rem';
        demo.backdrop.append(mine);
      }
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
    ]),
);
