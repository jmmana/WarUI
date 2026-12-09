import {
  buttonGroupExample,
  choice,
  valuedGroup,
  valuedSource,
  when,
  type ValuedButton,
} from '../../lib/button-group-example.js';

const items: readonly ValuedButton[] = [
  ['Compact', 'compact'],
  ['Cozy', 'cozy'],
  ['Comfortable', 'comfortable'],
];

export default buttonGroupExample(
  {
    featureId: 'BUTTO-A08-F05',
    title: 'Blazor integration',
    description:
      'The generated Blazor WarButtonGroup component exposes C# parameters (Label, Mode, Value), typed EventCallbacks (OnChange, OnChangeRequest, OnAction), and RenderFragments (ChildContent, CaptionContent, MenuContent) with automatic JS interop.',
    expectedBehavior:
      'Interacting with the group invokes OnChangeRequest or OnChange and keeps the Blazor model synchronized.',
    controls: [
      choice('binding', 'Binding', 'two-way', ['two-way', 'OnChange only']),
    ],
    api: [
      {
        kind: 'component',
        name: 'Value, OnChange, ChildContent',
        description:
          'Blazor Razor component with parameter syncing and JSInvokable callbacks.',
      },
    ],
    async render(target, { binding }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const twoWay = binding === 'two-way';
      const group = valuedGroup(doc, items, [
        ['label', 'Density'],
        ['mode', 'single'],
        ['value', 'cozy'],
        ...when('controlled', twoWay),
      ]) as InstanceType<typeof m.WarButtonGroup>;

      const model = { value: 'cozy' as unknown };
      const stateLine = doc.createElement('output');
      stateLine.style.display = 'block';
      stateLine.style.marginBlockStart = '0.5rem';
      const logLine = doc.createElement('output');
      logLine.style.display = 'block';
      logLine.style.marginBlockStart = '0.25rem';
      logLine.textContent = 'Events: none yet';

      const syncReadout = (): void => {
        stateLine.textContent = `Model.Value=${JSON.stringify(model.value)} | group.selectedValues=${JSON.stringify(group.selectedValues)}`;
      };

      m.listenButtonGroup(group, 'war-change-request', (event) => {
        if (twoWay) {
          logLine.textContent = `OnChangeRequest -> Value=${JSON.stringify(event.detail.value)}`;
          model.value = event.detail.value;
          group.value = model.value;
          syncReadout();
        }
      });
      m.listenButtonGroup(group, 'war-change', (event) => {
        logLine.textContent = `OnChange -> Value=${JSON.stringify(event.detail.value)}`;
        if (!twoWay) {
          model.value = event.detail.value;
        }
        syncReadout();
      });

      target.append(group, stateLine, logLine);
      await group.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = valuedSource(frame, items, [
      ['label', 'Density'],
      ['mode', 'single'],
      ['value', 'cozy'],
    ]);
    return frame === 'blazor'
      ? `<WarButtonGroup Label="Density" Mode="single" Controlled="true" Value="@modelValue" OnChangeRequest="@HandleChange">\n  <WarButton Value="compact">Compact</WarButton>\n  <WarButton Value="cozy">Cozy</WarButton>\n  <WarButton Value="comfortable">Comfortable</WarButton>\n</WarButtonGroup>`
      : base;
  },
);
