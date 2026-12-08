import {
  choice,
  slider,
  sliderExample,
  sliderSource,
  stack,
} from '../../lib/slider-example.js';

export default sliderExample(
  {
    featureId: 'SLID-A04-F02',
    title: 'Sizes and densities',
    description:
      'Offers small, medium, and large sizes paired with compact, default, or comfortable densities while keeping accessible hit targets.',
    expectedBehavior:
      'Changing size or density updates track thickness, thumb diameter, and spacing immediately.',
    controls: [
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
      choice('density', 'Density', 'default', [
        'compact',
        'default',
        'comfortable',
      ]),
    ],
    render(target, { size, density }) {
      const doc = target.ownerDocument;
      const el = slider(doc, '', [
        ['label', 'Toolbar zoom'],
        ['min', '50'],
        ['max', '200'],
        ['step', '10'],
        ['value', '100'],
        ['size', String(size)],
        ['density', String(density)],
        ['show-value', true],
        ['unit', '%'],
      ]);
      target.append(stack(doc, el));
    },
  },
  (frame) =>
    sliderSource(frame, '', [
      ['label', 'Toolbar zoom'],
      ['min', '50'],
      ['max', '200'],
      ['value', '100'],
      ['size', 'sm'],
      ['density', 'compact'],
      ['show-value', true],
    ]),
);
