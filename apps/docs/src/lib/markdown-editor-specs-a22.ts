import type { MarkdownEditorElement } from './markdown-editor-kit.js';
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

/** External rules that reach into the editor only through its parts. */
const partSkins = `
.war-skin-editorial::part(preview) { font-family: Georgia, serif; line-height: 1.7; }
.war-skin-editorial::part(toolbar) { border-block-end: 2px solid; }
.war-skin-terminal::part(base) { color-scheme: dark; background: Canvas; color: CanvasText; }
.war-skin-terminal::part(source) { font-family: monospace; color: CanvasText; }
.war-skin-glass::part(toolbar) { background: color-mix(in srgb, Canvas 60%, transparent); backdrop-filter: blur(8px); }
.war-skin-glass::part(status-bar) { border-block-start: 1px dashed; }
::part(divider):hover, ::part(divider):active { background: Highlight; }
`;

/** Shows getHtml() styled by getPreviewCSS() alone, in a shadow root of its own. */
async function renderStandalone(element: MarkdownEditorElement) {
  const doc = element.ownerDocument;
  const host = doc.createElement('div');
  host.dataset['role'] = 'standalone';
  const page = doc.createElement('div');
  page.className = 'preview';
  page.innerHTML = element.getHtml();
  const style = doc.createElement('style');
  // The first call loads the code of the sheet; it is there after the update.
  element.getPreviewCSS();
  await (element as unknown as { updateComplete: Promise<unknown> })
    .updateComplete;
  style.textContent = element.getPreviewCSS();
  host.attachShadow({ mode: 'open' }).append(style, page);
  element.parentElement?.querySelector('[data-role="standalone"]')?.remove();
  element.after(host);
}

/** The CSS a page would write for the tokens the editor carries now. */
const tokenCss = (element: HTMLElement) =>
  `war-markdown-editor { ${element.getAttribute('style') ?? ''} }`;

export const markdownSpecsA22: Record<string, MarkdownSpec> = {
  'MARK-A22-F01': [
    '--war-md-* Tokens',
    'Set `--war-md-*` custom properties on the editor or on anything above it to restyle the source, toolbar, syntax colours and preview. A token left unset keeps the global WarUI one. The tokens need one theming option on the editor; `variant="default"` turns them on and keeps the look.',
    {
      attributes: [
        ['mode', 'split'],
        ['source-highlighting', true],
        ['variant', 'default'],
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
    'Unset, the editor uses only the tokens of the page. `theme="auto"` also follows `data-theme`, a `.dark` class and the system around the editor; `light`, `dark` and `high-contrast` fix one editor.',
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
  'MARK-A22-F04': [
    'Shadow Parts Skins',
    'Page CSS restyles any region with `::part()`: `base`, `toolbar`, `toolbar-button`, `workspace`, `source-pane`, `source`, `divider`, `preview-pane`, `preview`, `outline`, `status-bar` and `find-bar`. The editor has no line gutter.',
    {
      attributes: [
        ['mode', 'split'],
        ['resizable', true],
        ['show-status', true],
      ],
      controls: [select('skin', 'default', 'editorial', 'terminal', 'glass')],
      apply: (element, values) => {
        element.className = `war-skin-${String(values['skin'])}`;
        const style = element.ownerDocument.createElement('style');
        style.textContent = partSkins;
        element.ownerDocument.head.append(style);
      },
    },
  ],
  'MARK-A22-F05': [
    'Preview and Code Themes',
    '`preview-theme` styles the prose (`default`, `github`, `editorial`, `compact`) and `code-theme` the code blocks (`auto`, `github-light`, `github-dark`, `monokai`, `nord`). `getPreviewCSS()` returns the same look for the HTML of `getHtml()`: the second box uses only those two.',
    {
      attributes: [['mode', 'preview']],
      controls: [
        select('preview-theme', 'default', 'github', 'editorial', 'compact'),
        select(
          'code-theme',
          'auto',
          'github-light',
          'github-dark',
          'monokai',
          'nord',
        ),
      ],
      apply: (element, values) => {
        for (const name of ['preview-theme', 'code-theme'])
          element.setAttribute(name, String(values[name]));
      },
      actions: { 'Render without the editor': renderStandalone },
    },
  ],
  'MARK-A22-F06': [
    'Density',
    '`density="compact"` tightens the mode switcher, toolbar, text padding and status line; unset, the editor takes the density of `war-ui-config`. On a touch screen buttons stay at least 44px.',
    {
      attributes: [
        ['mode', 'split'],
        ['show-status', true],
        ['toolbar', ''],
      ],
      controls: [select('density', 'comfortable', 'compact')],
      apply: (element, values) => {
        element.density = values['density'];
      },
      state: (element) => {
        const bar = element.shadowRoot?.querySelector('[part~="toolbar"]');
        return `toolbar height: ${bar?.getBoundingClientRect().height ?? 0}px`;
      },
      actions: { 'Read the toolbar height': () => undefined },
    },
  ],
  'MARK-A22-F08': [
    'Styles Stay Inside',
    'The editor keeps its styles in its shadow root, so resets of the page do not reach its lists, headings and tables.',
    {
      attributes: [['mode', 'preview']],
      controls: [
        {
          name: 'resets',
          label: 'host resets',
          type: 'checkbox',
          default: true,
        },
      ],
      apply: (element, values) => {
        if (!values['resets']) return;
        const style = element.ownerDocument.createElement('style');
        style.textContent =
          'ul, ol { list-style: none } h1, h2, h3 { font-size: 1em } pre { all: unset } table { border-collapse: separate }';
        element.ownerDocument.head.append(style);
      },
    },
  ],
  'MARK-A22-F11': [
    'Callouts and Own Renderers',
    '`enable-github-alerts` shows `> [!NOTE]`, TIP, IMPORTANT, WARNING and CAUTION as callouts. `previewRenderers` replaces the HTML of a node type; it is sanitized, and a renderer that throws keeps the default.',
    {
      value: [
        '> [!NOTE]',
        '> Read this first.',
        '',
        '> [!WARNING]',
        '> This cannot be undone.',
        '',
        'See the [guide](https://example.com/guide).',
      ].join('\n'),
      attributes: [
        ['mode', 'split'],
        ['enable-github-alerts', true],
        ['preview-class-name', 'article'],
      ],
      controls: [
        {
          name: 'linkRenderer',
          label: 'linkRenderer',
          type: 'checkbox',
          default: false,
        },
      ],
      apply: (element, values) => {
        element.previewRenderers = values['linkRenderer']
          ? {
              link: (node: { href?: string; text?: string }) =>
                `<a href="${node.href}">${node.text} (external)</a>`,
            }
          : undefined;
      },
    },
  ],
};
