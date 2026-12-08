import {
  buttonGroupExample,
  choice,
  logEvents,
  valuedGroup,
  valuedSource,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Bold', 'bold'],
  ['Italic', 'italic'],
  ['Underline', 'underline'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F01',
    title: 'Plain JavaScript usage',
    description:
      'war-button-group is a standard custom element whose attributes and properties stay in sync. Events are standard bubbling composed CustomEvents, and cloned or moved nodes keep working with no build step.',
    expectedBehavior:
      'Changing the mode or orientation updates the element attributes/properties and logs the standard events fired on interaction.',
    controls: [
      choice('mode', 'Mode attribute', 'single', ['single', 'multiple', 'action']),
      choice('orientation', 'Orientation attribute', 'horizontal', [
        'horizontal',
        'vertical',
      ]),
    ],
    api: [
      {
        kind: 'element',
        name: '<war-button-group>, addEventListener',
        description:
          'Standard custom element with attribute/property reflection and bubbling composed CustomEvents.',
      },
    ],
    async render(target, { mode, orientation }) {
      const doc = target.ownerDocument;
      const group = valuedGroup(doc, items, [
        ['label', 'Formatting'],
        ['mode', String(mode)],
        ['orientation', String(orientation)],
        ...(mode === 'single' ? ([['value', 'bold']] as const) : []),
        ...(mode === 'multiple' ? ([['values', 'bold,italic']] as const) : []),
      ]);

      const syncLine = doc.createElement('output');
      syncLine.style.display = 'block';
      syncLine.style.marginBlockStart = '0.5rem';
      const updateSync = (): void => {
        const g = group as unknown as {
          mode?: string;
          selectedValues?: readonly unknown[];
        };
        syncLine.textContent = `property mode=${String(g.mode)} | attr orientation=${group.getAttribute('orientation') ?? ''} | selected=${JSON.stringify(g.selectedValues ?? [])}`;
      };
      group.addEventListener('war-change', updateSync);
      group.addEventListener('war-action', updateSync);

      target.append(group, syncLine);
      logEvents(doc, target, group, ['war-select', 'war-change', 'war-action']);
      await (group as { updateComplete?: Promise<unknown> }).updateComplete;
      updateSync();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Formatting'],
      ['mode', 'single'],
      ['value', 'bold'],
    ]);
    return frame === 'html'
      ? `${base}\n<script>\n  const group = document.querySelector('war-button-group');\n  group.addEventListener('war-change', (e) => console.log(e.detail));\n</script>`
      : base;
  },
);
