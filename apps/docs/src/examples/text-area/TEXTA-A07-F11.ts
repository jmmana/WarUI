import {
  check,
  choice,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A07-F11',
    title: 'Touch and magnification',
    description:
      'Enlarges interactive controls with `touch-targets` and wraps toolbars and footers cleanly at high zoom or narrow viewports.',
    expectedBehavior:
      'Interactive controls meet 44px touch targets and content wraps without horizontal scrolling at 4x zoom.',
    controls: [
      check('touchTargets', 'Touch targets (44px)', true),
      choice('size', 'Size', 'lg', ['sm', 'md', 'lg']),
    ],
    render(target, { touchTargets, size }) {
      const doc = target.ownerDocument;
      const el = textArea(doc, 'Readable at 400% zoom with generous tap targets', [
        ['label', 'Magnified editor'],
        ['touch-targets', Boolean(touchTargets)],
        ['size', String(size)],
        ['clearable', true],
        ['copy-button', true],
        ['show-count', true],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    textAreaSource(frame, 'Readable at 400% zoom with generous tap targets', [
      ['label', 'Magnified editor'],
      ['touch-targets', true],
      ['size', 'lg'],
      ['clearable', true],
      ['copy-button', true],
    ]),
);
