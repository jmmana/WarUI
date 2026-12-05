import {
  action,
  card,
  check,
  eventLog,
  liveSpinner,
  num,
  panel,
  paragraph,
  spinnerExample,
  spinnerSource,
} from '../../lib/spinner-example.js';

export default spinnerExample(
  {
    featureId: 'SPIN-A08-F07',
    title: 'Blazor Server & WebAssembly component (<WarSpinner>)',
    description:
      'Provides a native Razor component (<WarSpinner>) in WarUI.Blazor supporting C# parameters (Spinning, Value, Size, Variant, Label, Mode), RenderFragment slots (LabelContent, IndicatorContent), and typed EventCallback (OnCancel).',
    expectedBehavior:
      'Updates render smoothly in Blazor Server and WebAssembly without JS boilerplate, and DisposeAsync handles circuit disconnect cleanly.',
    controls: [
      check('spinning', 'Spinning', true),
      num('value', 'Value', 80, 0, 100),
    ],
    api: [
      {
        kind: 'component',
        name: '<WarSpinner>, Spinning, Value, OnCancel, LabelContent, IndicatorContent',
        description:
          'Generated Blazor Razor component with IAsyncDisposable and @attributes splatting.',
      },
    ],
    async render(target, { spinning, value }) {
      const m = await import('@warlockcode/warui');
      const doc = target.ownerDocument;
      const el = liveSpinner(doc, [
        ['determinate', true],
        ['value', String(value)],
        ['cancelable', true],
        ['label', 'Syncing data...'],
        ['label-placement', 'end'],
      ]);
      el.spinning = Boolean(spinning);

      const status = paragraph(
        doc,
        `Blazor model: Spinning=${String(el.spinning)}, Value=${String(el.value)}`,
      );
      const log = eventLog(doc);
      m.listenSpinner(el, 'war-cancel', (ev) => {
        log.add(`OnCancel -> elapsed=${String(ev.detail.elapsed)}ms`);
      });

      const cancelBtn = action(doc, 'Cancel', () => {
        el.shadowRoot?.querySelector<HTMLButtonElement>('[part~="cancel"]')?.click();
      });

      target.append(panel(doc, card(doc, el), cancelBtn, status, log.element));
      await el.updateComplete;
    },
  },
  (frame) =>
    frame === 'blazor'
      ? `<WarSpinner Spinning="@IsLoading" Value="@Progress" Determinate="true" Label="Syncing data..." OnCancel="CancelSync" />`
      : spinnerSource(frame, '', [
          ['spinning', 'true'],
          ['value', '80'],
          ['label', 'Syncing data...'],
        ]),
);
