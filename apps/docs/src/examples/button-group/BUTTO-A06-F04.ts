import {
  buttonGroupExample,
  choice,
  groupOf,
  groupSource,
} from '../../lib/button-group-example.js';

const labels = ['Compact', 'View', 'Export'] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A06-F04',
    title: 'Density and size scales',
    description:
      'Independent density (compact, comfortable, spacious) and size (sm, md, lg) scales with safe touch targets.',
    expectedBehavior:
      'Density adjusts padding and control height while size adjusts font scale independently.',
    controls: [
      choice('density', 'Density', 'comfortable', [
        'compact',
        'comfortable',
        'spacious',
      ]),
      choice('size', 'Size', 'md', ['sm', 'md', 'lg']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = groupOf(doc, labels, [
        ['label', 'Density & size'],
        ['density', String(values.density ?? 'comfortable')],
        ['size', String(values.size ?? 'md')],
      ]);
      target.append(group);
    },
  },
  (frame) =>
    groupSource(frame, labels, [
      ['label', 'Density & size'],
      ['density', 'compact'],
      ['size', 'lg'],
    ]),
);
