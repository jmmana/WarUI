import {
  choice,
  copyButton,
  copyButtonExample,
  copyButtonSource,
  textControl,
} from '../../lib/copy-button-example.js';

export default copyButtonExample(
  {
    featureId: 'COPY-A08-F05',
    title: 'Blazor integration',
    description:
      'Provides WarUI.Blazor <WarCopyButton> with strongly typed parameters, RenderFragment slots (ChildContent, SuccessContent, EmptyContent), EventCallbacks, and culture support for Server, WebAssembly, and Static SSR.',
    expectedBehavior:
      'Model values, culture locale, and OnCopySuccess callbacks synchronize without manual JS interop.',
    controls: [
      textControl('value', 'Model.Value', 'dotnet add package WarUI.Blazor'),
      choice('locale', 'Culture', 'en-US', ['en-US', 'es-ES', 'fr-FR']),
    ],
    api: [
      {
        kind: 'component',
        name: '<WarCopyButton />, OnCopySuccess, ChildContent',
        description:
          'Generated Blazor component for Server, WebAssembly, and Static SSR modes.',
      },
    ],
    render(target, state) {
      const doc = target.ownerDocument;
      let lastCopied = '(none)';
      const el = copyButton(target, 'Copy Blazor model', [
        ['value', String(state.value)],
        ['locale', String(state.locale)],
      ]);
      const out = doc.createElement('pre');
      const sync = () => {
        out.textContent = `Model.Value="${String(el.value)}" | Culture=${String(state.locale)} | OnCopySuccess="${lastCopied}"`;
      };
      el.addEventListener('war-copy-success', (ev) => {
        lastCopied = String((ev as CustomEvent<{ text: string }>).detail.text);
        sync();
      });
      sync();
      target.append(out);
    },
  },
  (frame) =>
    frame === 'blazor'
      ? `<WarCopyButton\n  Value="@model.Snippet"\n  Locale="@CultureInfo.CurrentUICulture.Name"\n  OnCopySuccess="HandleCopied"\n>\n  Copy Blazor model\n</WarCopyButton>`
      : copyButtonSource(frame, 'Copy Blazor model', [
          ['value', 'dotnet add package WarUI.Blazor'],
          ['locale', 'en-US'],
        ]),
);
