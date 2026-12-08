import {
  apply,
  choice,
  frame as box,
  stack,
  stackExample,
  stackSource,
} from '../../lib/stack-example.js';

export default stackExample(
  {
    featureId: 'STAC-A03-F12',
    title: 'Layout presets: plain, card and toolbar',
    description:
      'variant sets sensible defaults for axis, gap, align and divider; any explicit attribute overrides the preset.',
    expectedBehavior:
      'Each preset applies its layout defaults and honours explicit overrides such as gap.',
    controls: [
      choice('variant', 'Variant', 'toolbar', ['plain', 'card', 'toolbar']),
      choice('gap', 'Gap (empty keeps the preset)', '', [
        '',
        'xs',
        'sm',
        'md',
        'lg',
        'xl',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const element = stack(doc, [], 3, ['Open', 'Save', 'Share']);
      apply(element, values, ['variant', 'gap']);
      target.append(box(doc, 'padding:0.5rem', element));
    },
  },
  (frame) => stackSource(frame, '', [['variant', 'toolbar']]),
);
