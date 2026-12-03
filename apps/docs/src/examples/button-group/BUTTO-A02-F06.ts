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
    featureId: 'BUTTO-A02-F06',
    title: 'Controlled and uncontrolled value',
    description:
      'The group manages its own state, or the host decides on every change request.',
    expectedBehavior:
      'In controlled mode a click only requests a change; the host here refuses Month and accepts the rest.',
    controls: [check('controlled', 'Controlled', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'single'],
        ...when('controlled', values.controlled === true),
      ]);
      withReadout(doc, target, group);
      group.addEventListener('war-change-request', (event) => {
        const detail = (event as CustomEvent<{ value: unknown }>).detail;
        if (detail.value === 'month') {
          event.preventDefault();
          return;
        }
        if (values.controlled === true)
          (group as unknown as { value: unknown }).value = detail.value;
      });
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'single'],
      ['controlled', 'true'],
    ]),
);
