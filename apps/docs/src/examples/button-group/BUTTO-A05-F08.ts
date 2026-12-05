import {
  buttonGroupExample,
  check,
  richGroup,
  richSource,
  when,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Save', [['tooltip', 'Save changes (Ctrl+S)']]],
  ['Share', [['tooltip', 'Share link with collaborators']]],
  ['Print', [['tooltip', 'Print current view']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A05-F08',
    title: 'Tooltips and hover content',
    description:
      'Tooltips appear on focus (when show-on-focus is enabled) or hover, persist while hovered, and dismiss on Escape.',
    expectedBehavior:
      'Focusing a button opens its tooltip immediately when show-on-focus is enabled; Escape dismisses it and F1 re-opens it.',
    controls: [check('showOnFocus', 'Show on focus', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const onFocus = values.showOnFocus !== false;
      const group = richGroup(doc, buttons, [
        ['label', 'Document actions'],
        ...(onFocus ? [] : ([['show-on-focus', 'false']] as const)),
        ...when('tooltip-delay', 200),
      ]);
      target.append(group);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Document actions'],
      ['show-on-focus', true],
    ]),
);
