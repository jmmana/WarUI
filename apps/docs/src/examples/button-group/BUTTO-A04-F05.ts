import {
  buttonGroupExample,
  check,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Publish now', [['value', 'publish']]],
];

const splitItems = [
  { value: 'publish', label: 'Publish now' },
  { value: 'schedule', label: 'Schedule post' },
  { value: 'draft', label: 'Save as draft' },
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F05',
    title: 'Split button pattern',
    description:
      'Combines a primary action with a menu of alternatives, optionally remembering the last selected choice.',
    expectedBehavior:
      'Choosing an alternative emits war-button-group-split-select and updates the primary action when split-remember is enabled.',
    controls: [check('remember', 'Remember choice', true)],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Publish'],
        ['menu-label', 'More publish options'],
        ['split-remember', values.remember === false ? 'false' : 'true'],
      ]) as HTMLElement & { splitMenu?: unknown };
      group.splitMenu = splitItems;
      logEvents(doc, target, group, [
        'war-action',
        'war-button-group-split-select',
      ]);
      target.style.minBlockSize = '10rem';
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Publish'],
      ['menu-label', 'More publish options'],
      ['split-menu', true],
      ['split-remember', 'true'],
    ]),
);
