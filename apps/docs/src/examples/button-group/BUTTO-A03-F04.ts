import {
  buttonGroupExample,
  check,
  choice,
  logEvents,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  [
    'Inbox',
    [
      ['badge', '5'],
      ['badge-label', 'unread'],
    ],
  ],
  [
    'Alerts',
    [
      ['badge', '240'],
      ['badge-label', 'alerts'],
    ],
  ],
  ['Drafts'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F04',
    title: 'Badges and counters on buttons',
    description:
      'A button can show a count or a short state badge. Large numbers are capped and the position is a token.',
    expectedBehavior:
      'Inbox shows 5, Alerts caps at 99+; the position control moves the badge to a corner.',
    controls: [
      choice('position', 'Position', 'end', ['end', 'top-end', 'top-start']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Mailbox'],
        ['badge-position', String(values.position ?? 'end')],
      ]);
      target.append(group);
      target.style.paddingBlockStart = '0.75rem';
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Mailbox'],
      ['badge-position', 'top-end'],
    ]),
);
