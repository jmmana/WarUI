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
    featureId: 'BUTTO-A02-F10',
    title: 'Select all and invert',
    description: 'selectAll() and invert() act on every enabled button.',
    expectedBehavior:
      'The helper buttons select all enabled buttons or invert them; the disabled button is skipped.',
    controls: [check('limit', 'Limit to 2', false)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Calendar view'],
        ['mode', 'multiple'],
        ...when('max', values.limit === true ? '2' : false),
      ]);
      withReadout(doc, target, group);
      const api = group as unknown as {
        selectAll(): boolean;
        invert(): boolean;
      };
      group.querySelectorAll('war-button')[2]?.setAttribute('disabled', '');
      for (const [text, run] of [
        ['Select all', () => api.selectAll()],
        ['Invert', () => api.invert()],
      ] as const) {
        const helper = doc.createElement('button');
        helper.type = 'button';
        helper.textContent = text;
        helper.addEventListener('click', run);
        target.append(helper);
      }
    },
  },
  (frame) =>
    valuedSource(frame, items, [
      ['label', 'Calendar view'],
      ['mode', 'multiple'],
      ['max', '2'],
    ]),
);
