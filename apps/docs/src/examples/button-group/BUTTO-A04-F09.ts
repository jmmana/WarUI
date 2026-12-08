import {
  buttonGroupExample,
  choice,
  logEvents,
  richGroup,
  richSource,
  type ButtonSpec,
} from '../../lib/button-group-example.js';

const buttons: readonly ButtonSpec[] = [
  ['Compact', [['value', 'compact']]],
  ['Comfortable', [['value', 'comfortable']]],
  ['Spacious', [['value', 'spacious']]],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A04-F09',
    title: 'Persistence of choice',
    description:
      'Remembers the last selection under a host key using localStorage, sessionStorage or no storage.',
    expectedBehavior:
      'Selecting an option persists it under persist-key; Reset clears the stored key and restores default-value.',
    controls: [
      choice('storage', 'Storage', 'session', ['session', 'local', 'none']),
    ],
    render(target, values) {
      const doc = target.ownerDocument;
      const group = richGroup(doc, buttons, [
        ['label', 'Density'],
        ['mode', 'single'],
        ['default-value', 'comfortable'],
        ['persist-key', 'warui-docs-density-demo'],
        ['persist-storage', String(values.storage ?? 'session')],
      ]) as HTMLElement & { reset?: () => boolean };

      const resetBtn = doc.createElement('button');
      resetBtn.type = 'button';
      resetBtn.textContent = 'Reset stored choice';
      resetBtn.style.marginInlineStart = '0.5rem';
      resetBtn.addEventListener('click', () => group.reset?.());

      logEvents(doc, target, group, ['war-change', 'war-button-group-persist']);
      target.append(resetBtn);
    },
  },
  (frame) =>
    richSource(frame, buttons, [
      ['label', 'Density'],
      ['mode', 'single'],
      ['default-value', 'comfortable'],
      ['persist-key', 'warui-docs-density-demo'],
      ['persist-storage', 'session'],
    ]),
);
