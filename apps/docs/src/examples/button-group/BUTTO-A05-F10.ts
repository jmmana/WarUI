import {
  buttonGroupExample,
  choice,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Overview', [['value', 'overview']]],
  ['Activity', [['value', 'activity']]],
  ['Settings', [['value', 'settings']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F10',
    title: 'Reduced motion',
    description:
      'Honours prefers-reduced-motion automatically and provides a manual auto, reduce, or full override.',
    expectedBehavior:
      'Selecting reduce disables indicator transitions while keeping state changes instant and clear.',
    controls: [
      choice('motion', 'Motion preference', 'reduce', [
        'auto',
        'reduce',
        'full',
      ]),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const motion = String(values.motion ?? 'reduce');
      const group = richGroup(doc, buttons, [
        ['label', 'Section tabs'],
        ['mode', 'single'],
        ['value', 'overview'],
        ['indicator', 'slider'],
        ['motion', motion],
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Section tabs'],
      ['mode', 'single'],
      ['value', 'overview'],
      ['indicator', 'slider'],
      ['motion', 'reduce'],
    ]),
);
