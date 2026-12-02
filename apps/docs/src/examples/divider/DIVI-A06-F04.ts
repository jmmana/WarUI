import {
  check,
  choice,
  divider,
  dividerExample,
  dividerSource,
  stage,
  text,
} from '../../lib/divider-example.js';

export default dividerExample(
  {
    featureId: 'DIVI-A06-F04',
    title: 'Density and size scales',
    description: 'Choose density and label size.',
    expectedBehavior: 'Spacing and label text change with the scales.',
    controls: [
      choice('density', 'Density', 'normal', [
        'compact',
        'normal',
        'comfortable',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, { density, size }) {
      const doc = target.ownerDocument;
      const el = divider(doc, '', [
        ['label', 'Density'],
        ['density', String(density)],
        ['size', String(size)],
      ]);
      target.append(
        stage(doc, 'column', text(doc, 'Above'), el, text(doc, 'Below')),
      );
    },
  },
  (frame) =>
    dividerSource(frame, '', [
      ['label', 'Density'],
      ['density', 'compact'],
      ['size', 'md'],
    ]),
);
