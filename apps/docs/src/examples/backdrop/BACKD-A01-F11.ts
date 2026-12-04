import {
  backdropDemo,
  backdropExample,
  backdropSource,
  check,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A01-F11',
    title: 'Edge-to-edge and safe areas',
    description:
      'The dim layer always reaches every screen edge, under notches and system bars. With safe-area the slotted content is padded by env(safe-area-inset-*).',
    expectedBehavior:
      'The dim fills the stage; the centred content keeps clear of the insets on devices that report them. Resize the stage to see it follow.',
    controls: [
      check('safeArea', 'Safe-area padding', true),
      {
        name: 'width',
        label: 'Stage width (%)',
        type: 'number',
        default: 100,
        min: 30,
        max: 100,
      },
    ],
    render(target, { safeArea, width }) {
      const demo = backdropDemo(target, [
        ['open', true],
        ...(safeArea ? [['safe-area', true] as const] : []),
      ]);
      demo.stage.style.inlineSize = `${width}%`;
      const label = target.ownerDocument.createElement('span');
      label.textContent = 'Slotted content';
      label.style.cssText = 'padding:0.5rem;background:Canvas;color:CanvasText';
      demo.backdrop.append(label);
    },
  },
  (frame) =>
    backdropSource(frame, 'Content', [
      ['open', true],
      ['safe-area', true],
    ]),
);
