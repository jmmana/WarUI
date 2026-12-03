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
    featureId: 'BUTTO-A02-F03',
    title: 'Action-only mode',
    description: 'Buttons are independent actions with no selected state.',
    expectedBehavior:
      'Clicking a button reports it as the last action; nothing stays pressed.',
    controls: [check('disabledSecond', 'Disable Week', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'action'],
      ]);
      withReadout(doc, target, group);
      if (values.disabledSecond === true)
        group.querySelectorAll('war-button')[1]?.setAttribute('disabled', '');
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'action'],
    ]),
);
