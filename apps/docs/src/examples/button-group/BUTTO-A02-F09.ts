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
    featureId: 'BUTTO-A02-F09',
    title: 'Clear selection button',
    description: 'A clear button appears while something is selected.',
    expectedBehavior:
      'Selecting a button shows the clear button; clicking it empties the selection and returns focus to the group.',
    controls: [check('clearable', 'Clearable', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        ...when('clearable', values.clearable === true),
        ['default-values', 'day'],
      ]);
      withReadout(doc, target, group);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['clearable', 'true'],
      ['default-values', 'day'],
    ]),
);
