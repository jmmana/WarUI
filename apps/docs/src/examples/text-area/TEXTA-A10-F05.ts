import {
  actions,
  choice,
  readout,
  stack,
  textArea,
  textAreaExample,
  textAreaSource,
} from '../../lib/text-area-example.js';

export default textAreaExample(
  {
    featureId: 'TEXTA-A10-F05',
    title: 'Blazor integration',
    description:
      'Generated `<WarTextArea />` Razor component provides `@bind-Value`, `EditContext` validation linkage, `RenderFragment` slots (`LabelContent`, `FooterContent`), and culture-aware formatting.',
    expectedBehavior:
      'Typing updates the bound C# model readout and notifies `EditContext` validation state.',
    controls: [
      choice('binding', 'Binding', '@bind-Value', [
        '@bind-Value',
        'EditForm',
        'InteractiveServer',
      ]),
    ],
    render(target, { binding }) {
      const doc = target.ownerDocument;
      let blazorModel = 'Blazor EditForm notes';

      const el = textArea(doc, '', [
        ['label', `Blazor (${String(binding)})`],
        ['value', blazorModel],
        ['required', true],
      ]) as HTMLElement & {
        value: string;
        checkValidity: () => boolean;
      };

      const status = readout(
        doc,
        `binding=${String(binding)} | Model.Value="${blazorModel}" | EditContext.Valid=${String(el.checkValidity())}`,
      );

      el.addEventListener('war-change', (e) => {
        blazorModel = (e as CustomEvent<{ value: string }>).detail.value;
        status.textContent = `binding=${String(binding)} | Model.Value="${blazorModel}" | EditContext.Valid=${String(el.checkValidity())}`;
      });

      const bar = actions(doc, [
        {
          label: 'Stream 2KB text',
          onClick: () => {
            el.value = 'Streamed chunk. '.repeat(128).trim();
            status.textContent = `binding=${String(binding)} | Streamed chars=${el.value.length}`;
          },
        },
      ]);

      target.append(stack(doc, el, bar, status));
    },
  },
  (frame) =>
    textAreaSource(frame, '', [
      ['label', 'Blazor notes'],
      ['value', 'Blazor EditForm notes'],
      ['required', true],
    ]),
);
