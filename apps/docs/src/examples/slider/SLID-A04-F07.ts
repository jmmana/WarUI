import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F07',
    title: 'Responsive width',
    description:
      'Fills available width, thinning tick labels and switching to a compact layout automatically as container width shrinks.',
    expectedBehavior:
      'Narrowing the container width adapts spacing and thins ticks smoothly without layout jumps.',
    controls: [
      choice('width', 'Container width', '100%', [
        '100%',
        '320px',
        '220px',
        '160px',
      ]),
    ],
    render(target, { width }) {
      const doc = target.ownerDocument;
      const box = stack(doc);
      box.style.inlineSize = String(width);
      box.style.maxInlineSize = String(width);
      const el = slider(doc, '', [
        ['label', 'Sidebar filter'],
        ['min', '0'],
        ['max', '100'],
        ['value', '50'],
        ['ticks', '10'],
        ['responsive', true],
        ['show-value', true],
      ]);
      box.append(el);
      target.append(box);
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Sidebar filter'],
      ['min', '0'],
      ['max', '100'],
      ['value', '50'],
      ['ticks', '10'],
      ['responsive', true],
      ['show-value', true],
    ]),
);
