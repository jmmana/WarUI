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
    featureId: 'BUTTO-A02-F01',
    title: 'Single selection',
    description:
      'One button is selected at a time; clicking the selected one clears it unless the group is required.',
    expectedBehavior:
      'Clicking a button selects it and deselects the other; the read-out shows the single value.',
    controls: [check('required', 'Required', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'single'],
        ...when('required', values.required === true),
        ['default-value', 'week'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'single'],
      ['default-value', 'week'],
    ]),
);
