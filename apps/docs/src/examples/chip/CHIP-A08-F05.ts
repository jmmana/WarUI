import {
  chip,
  chipExample,
  chipSource,
  choice,
  logOf,
  readout,
  row,
} from '../../lib/chip-example.js';

export default chipExample(
  {
    featureId: 'CHIP-A08-F05',
    title: 'Blazor integration',
    description:
      'The generated Blazor WarChip component exposes C# parameters (Label, Selected, Variant), typed EventCallbacks (OnChange, OnClick, OnRemove), and RenderFragments (ChildContent, LabelContent, IconContent) with automatic JS interop.',
    expectedBehavior:
      'Interacting with the chip invokes OnChange and keeps the Blazor model synchronized.',
    controls: [
      choice('binding', 'Binding', 'two-way', ['two-way', 'OnChange only']),
    ],
    api: [
      {
        kind: 'component',
        name: 'Selected, OnChange, ChildContent',
        description:
          'Blazor Razor component with parameter syncing and JSInvokable callbacks.',
      },
    ],
    async render(target, { binding }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = chip(doc, '', [
        ['label', 'Blazor Chip'],
        ['variant', 'filter'],
        ['value', 'blazor-chip'],
      ]) as InstanceType<typeof m.WarChip>;
      const model = { selected: false };
      const stateLine = readout(doc);
      const log = logOf(doc, 4);

      const syncReadout = (): void => {
        stateLine.textContent = `Model.Selected=${String(model.selected)} | chip.selected=${String(el.selected)}`;
      };

      m.listenChip(el, 'war-change', (event) => {
        log.add(`OnChange -> Selected=${String(event.detail.selected)}`);
        if (binding === 'two-way') {
          model.selected = event.detail.selected;
          el.selected = model.selected;
        }
        syncReadout();
      });

      target.append(row(doc, el), stateLine, log.element);
      await el.updateComplete;
      syncReadout();
    },
  },
  (frame) => {
    const base = chipSource(frame, '', [
      ['label', 'Blazor Chip'],
      ['variant', 'filter'],
      ['value', 'blazor-chip'],
    ]);
    return frame === 'blazor'
      ? `<WarChip Label="Blazor Chip" Variant="filter" Selected="@selected" OnChange="@HandleChange" />`
      : base;
  },
);
