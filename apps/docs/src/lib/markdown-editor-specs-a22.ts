import type { MarkdownSpec } from './markdown-editor-specs.js';

const choices = (...values: string[]) =>
  values.map((value) => ({ value, label: value }));

const select = (name: string, ...values: string[]) => ({
  name,
  label: name,
  type: 'select' as const,
  default: values[0]!,
  options: choices(...values),
});

/** The CSS a page would write for the tokens the editor carries now. */
const tokenCss = (element: HTMLElement) =>
  `war-markdown-editor { ${element.getAttribute('style') ?? ''} }`;

export const markdownSpecsA22: Record<string, MarkdownSpec> = {
  'MARK-A22-F01': [
    '--war-md-* Tokens',
    'Set `--war-md-*` custom properties on the editor or on anything above it to restyle the source, toolbar, syntax colours and preview. A token left unset keeps the global WarUI one.',
    {
      attributes: [
        ['mode', 'split'],
        ['source-highlighting', true],
      ],
      controls: [
        select('radius', '6px', '0px', '12px', '20px'),
        select('font-size', '14px', '12px', '16px', '20px'),
        select(
          'syntax-heading',
          'theme',
          'CanvasText',
          'LinkText',
          'VisitedText',
        ),
        select('toolbar-bg', 'theme', 'Canvas', 'ButtonFace'),
      ],
      apply: (element, values) => {
        for (const [name, value] of Object.entries(values))
          if (value !== 'theme')
            element.style.setProperty(`--war-md-${name}`, String(value));
      },
      state: tokenCss,
    },
  ],
  'MARK-A22-F02': [
    'Light, Dark and High Contrast',
    '`theme="auto"` follows `data-theme`, a `.dark` class and the system around the editor; `light`, `dark` and `high-contrast` fix one editor.',
    {
      attributes: [
        ['mode', 'split'],
        ['source-highlighting', true],
      ],
      controls: [select('theme', 'auto', 'light', 'dark', 'high-contrast')],
      apply: (element, values) => {
        element.theme = values['theme'];
      },
    },
  ],
  'MARK-A22-F03': [
    'Surface Variants',
    '`variant` frames the editor as `default`, `bordered`, `borderless` or `elevated`. The focused editor is outlined in every variant.',
    {
      controls: [
        select('variant', 'default', 'bordered', 'borderless', 'elevated'),
      ],
      apply: (element, values) => {
        element.variant = values['variant'];
      },
      actions: { 'Focus editor': (element) => element.focus() },
    },
  ],
};
