import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Left', 'left'],
  ['Center', 'center'],
  ['Right', 'right'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F12',
    title: 'Testing utilities per framework',
    description:
      'setButtonGroupData, interactWithButtonGroup, and readButtonGroup drive and inspect any WarButtonGroup through its public API and accessible state without touching internal shadow DOM selectors.',
    expectedBehavior:
      'Choosing a test helper runs it against the live group and logs the resulting state or event detail.',
    controls: [
      choice('helper', 'Helper', 'interactWithButtonGroup', [
        'setButtonGroupData',
        'interactWithButtonGroup',
        'readButtonGroup',
      ]),
    ],
    api: [
      {
        kind: 'function',
        name: 'setButtonGroupData, interactWithButtonGroup, readButtonGroup',
        description:
          'Framework-agnostic headless testing helpers using public properties and accessible state.',
      },
    ],
    async render(target, { helper }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Test Target'],
        ['mode', 'multiple'],
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.5rem';

      target.append(group, logLine);
      await group.updateComplete;

      if (helper === 'setButtonGroupData') {
        await m.setButtonGroupData(group, {
          label: 'Updated Target',
          values: ['left', 'right'],
        });
        logLine.textContent = `setButtonGroupData -> ${JSON.stringify(m.readButtonGroup(group))}`;
      } else if (helper === 'interactWithButtonGroup') {
        const result = m.interactWithButtonGroup(group, {
          type: 'click',
          target: 'center',
        });
        logLine.textContent = `interactWithButtonGroup(center) -> ${JSON.stringify(result)}`;
      } else {
        logLine.textContent = `readButtonGroup -> ${JSON.stringify(m.readButtonGroup(group))}`;
      }
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Test Target'],
      ['mode', 'multiple'],
    ]);
    return frame === 'html'
      ? `${base}\n// await setButtonGroupData(group, { values: ['left'] }); interactWithButtonGroup(group, { type: 'click', target: 'center' }); readButtonGroup(group);`
      : base;
  },
);
