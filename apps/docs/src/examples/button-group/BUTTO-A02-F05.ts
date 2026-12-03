import {
  check,
  choice,
  valuedGroup,
  valuedSource,
  withReadout,
  when,
} from '../../lib/button-group-example.js';
import { buttonGroupExample } from '../../lib/button-group-example.js';

const items = [
  ['Day', 'day'],
  ['Week', 'week'],
  ['Month', 'month'],
] as const;

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A02-F05',
    title: 'Selection limits',
    description:
      'Minimum and maximum selected counts; refused clicks are explained.',
    expectedBehavior:
      'Selecting past the maximum, or below the minimum, is refused and a message explains the limit.',
    controls: [
      { name: 'min', label: 'Min', type: 'number', default: 1, min: 0, max: 3 },
      { name: 'max', label: 'Max', type: 'number', default: 2, min: 0, max: 3 },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        ['min', String(values.min)],
        ['max', String(values.max)],
        ['default-values', 'day'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['min', '1'],
      ['max', '2'],
      ['default-values', 'day'],
    ]),
);
