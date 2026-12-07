import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A02-F08',
    title: 'Content slot and centring',
    description:
      'Slotted content sits above the dim layer, centred or aligned with align; tall content scrolls.',
    expectedBehavior:
      'Changing align moves the content; tall content scrolls inside.',
    controls: [
      choice('align', 'Align', 'center', [
        'center',
        'start',
        'end',
        'top',
        'bottom',
      ]),
    ],
    render(target, v) {
      const demo = backdropDemo(target, [
        ['open', true],
        ['align', String(v.align)],
      ]);
      const card = target.ownerDocument.createElement('div');
      card.textContent = 'Slotted content';
      card.style.cssText = 'background:white;color:black;padding:1rem';
      demo.backdrop.append(card);
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['align', 'center'],
    ]),
);
