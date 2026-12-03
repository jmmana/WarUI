import {
  chip,
  chipExample,
  chipSource,
  choice,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A06-F04',
    title: 'Density and size scales',
    description:
      'density (compact, normal, comfortable) and size (sm, md, lg) are independent. Without density the chip inherits it from the page through data-war-density. The block size never drops below 24 CSS pixels.',
    expectedBehavior:
      'Changing density or size changes spacing and font size; the chip stays usable as a target.',
    controls: [
      choice('density', 'Density', 'compact', [
        'compact',
        'normal',
        'comfortable',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { density, size }) {
      const doc = target.ownerDocument;
      target.append(
        row(
          doc,
          chip(doc, '', [
            ['label', 'Dense'],
            ['variant', 'filter'],
            ['density', String(density)],
            ['size', String(size)],
          ]),
        ),
      );
    },
  },
  (frame) =>
    chipSource(frame, '', [
      ['label', 'Dense'],
      ['density', 'compact'],
      ['size', 'md'],
    ]),
);
