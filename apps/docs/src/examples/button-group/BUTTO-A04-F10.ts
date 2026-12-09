import {
  buttonGroupExample,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Undo', [['data-priority', '10']]],
  ['Redo', [['data-priority', '9']]],
  ['Share', [['data-priority', '4']]],
  ['Export', [['data-priority', '1']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F10',
    title: 'Responsive toolbar integration',
    description:
      'Coordinates groups inside a toolbar and collapses low-priority actions cleanly on narrow screens using data rules.',
    expectedBehavior:
      'Narrowing the toolbar width switches priority states and emits war-button-group-toolbar-collapse.',
    controls: [
      {
        name: 'width',
        label: 'Toolbar width (px)',
        type: 'number',
        default: 360,
        min: 140,
        max: 600,
      },
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const box = doc.createElement('div');
      box.style.inlineSize = `${Number(values.width ?? 360)}px`;
      box.style.maxInlineSize = '100%';

      const group = richGroup(doc, buttons, [
        ['label', 'Document toolbar'],
        ['toolbar', true],
        ['overflow', 'menu'],
        ['toolbar-priority', '5'],
      ]) as HTMLElement & { toolbarRules?: unknown };
      group.id = 'docs-toolbar-main';
      group.toolbarRules = [
        { id: 'docs-toolbar-main', priority: 5, maxWidth: 260, collapse: 'overflow' },
      ];
      box.append(group);
      target.append(box);
      logEvents(doc, target, group, [
        'war-button-group-toolbar-collapse',
        'war-overflow-change',
      ]);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Document toolbar'],
      ['toolbar', true],
      ['overflow', 'menu'],
      ['toolbar-priority', '5'],
    ]),
);
