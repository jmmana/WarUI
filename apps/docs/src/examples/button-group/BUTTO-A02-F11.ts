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
    featureId: 'BUTTO-A02-F11',
    title: 'Default and initial selection',
    description: 'The group starts with default values and can reset to them.',
    expectedBehavior:
      'Change the selection, then press Reset to return to Week and Month.',
    controls: [check('invalid', 'Add an unknown default', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        [
          'default-values',
          values.invalid === true ? 'week,month,ghost' : 'week,month',
        ],
      ]);
      withReadout(doc, target, group);
      const reset = doc.createElement('button');
      reset.type = 'button';
      reset.textContent = 'Reset';
      reset.addEventListener('click', () =>
        (group as unknown as { reset(): boolean }).reset(),
      );
      target.append(reset);
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['default-values', 'week,month'],
    ]),
);
