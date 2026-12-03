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
  ['Overview', [['value', 'overview']]],
  ['Details', [['value', 'details']]],
  [
    'Docs',
    [
      ['href', '#docs'],
      ['target', '_blank'],
    ],
  ],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A03-F05',
    title: 'Link buttons in a group',
    description:
      'Links and buttons mix in one group with the same style; links keep normal navigation and stay out of the selection.',
    expectedBehavior:
      'The Docs link navigates (also with Ctrl-click); the other buttons select as usual.',
    controls: [check('single', 'Selection mode', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Sections'],
        ...(values.single === true ? ([['mode', 'single']] as const) : []),
      ]);
      logEvents(doc, target, group, ['war-select', 'war-change']);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Sections'],
      ['mode', 'single'],
    ]),
);
