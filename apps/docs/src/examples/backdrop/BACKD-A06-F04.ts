import {
  backdropDemo,
  backdropExample,
  backdropSource,
  choice,
} from '../../lib/backdrop-example.js';

export default backdropExample(
  {
    featureId: 'BACKD-A06-F04',
    title: 'Density and size scales',
    description:
      'density (compact, comfortable, spacious) and size (sm, md, lg) change spacing and font size; touch targets stay safe.',
    expectedBehavior: 'Spacing and text grow with the scale.',
    controls: [
      choice('density', 'Density', 'compact', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, v) {
      void v;
      const doc = target.ownerDocument;
      const demo = backdropDemo(target, [
        ['open', true],
        ['loading', true],
        ['message', 'Saving'],
        ['progress', '45'],
        ['density', String(v.density)],
        ['size', String(v.size)],
      ]);
      void doc;
    },
  },
  (frame) =>
    backdropSource(frame, '', [
      ['open', true],
      ['loading', true],
      ['message', 'Saving'],
      ['progress', '45'],
      ['density', 'compact'],
      ['size', 'sm'],
    ]),
);
