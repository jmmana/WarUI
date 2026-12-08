import {
  backdropDemo,
  backdropExample,
  backdropSource,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F10',
    title: 'Hover and delay dismissal',
    description:
      'hover-dismiss closes the backdrop after the pointer has left the content for that many milliseconds; re-entering cancels the timer.',
    expectedBehavior:
      'Move the pointer over the content and away; it closes after the delay.',
    controls: [
      {
        name: 'hover-dismiss',
        label: 'Delay (ms)',
        type: 'number',
        default: 800,
        min: 100,
        max: 5000,
      },
    ],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['hover-dismiss', String(v['hover-dismiss'])],
      ]);
      const card = target.ownerDocument.createElement('div');
      card.textContent = 'Hover me, then leave';
      card.style.cssText = 'background:white;color:black;padding:1rem';
      demo.backdrop.append(card);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['hover-dismiss', '800'],
    ]),
);
