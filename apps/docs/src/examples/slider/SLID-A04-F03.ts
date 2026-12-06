import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F03',
    title: 'Thumb shapes and templates',
    description:
      'Customises the thumb with shapes, icons, or an inline value template while preserving the focus ring, hit area, and accessible name.',
    expectedBehavior:
      'Switching shape or template updates the thumb visuals immediately while keeping keyboard and pointer control intact.',
    controls: [
      choice('thumbShape', 'Shape', 'circle', [
        'circle',
        'square',
        'pill',
        'diamond',
        'bar',
      ]),
      choice('template', 'Template', 'value', ['none', 'value', 'icon']),
    ],
    render(target, { thumbShape, template }) {
      const doc = target.ownerDocument;
      const attrs: [string, string | boolean][] = [
        ['label', 'Gain'],
        ['min', '0'],
        ['max', '100'],
        ['value', '55'],
        ['thumb-shape', String(thumbShape)],
      ];
      if (template === 'value') {
        attrs.push(['show-thumb-value', true]);
      } else if (template === 'icon') {
        attrs.push(['thumb-template', 'icon:volume-high']);
      }
      const el = slider(doc, '', attrs);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Gain'],
      ['min', '0'],
      ['max', '100'],
      ['value', '55'],
      ['thumb-shape', 'pill'],
      ['show-thumb-value', true],
    ]),
);
