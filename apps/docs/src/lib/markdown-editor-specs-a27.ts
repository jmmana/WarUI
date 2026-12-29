import type { MarkdownSpec } from './markdown-editor-specs.js';

/** A table wide enough to scroll inside the preview. */
const wideTable = [
  '| Plan | Seats | Storage | Projects | Support | History | Exports | Price |',
  '|---|---|---|---|---|---|---|---|',
  '| Starter | 3 seats | 5 gigabytes | 10 projects | Community | 30 days | Markdown | Free |',
  '| Business | 25 seats | 500 gigabytes | Unlimited | Priority | 2 years | Everything | Monthly |',
].join('\n');

const choices = (...values: string[]) =>
  values.map((value) => ({ value, label: value }));

/** The keyboard attributes of the source right now. */
const inspect = (element: HTMLElement) => {
  const source = element.shadowRoot?.querySelector('textarea');
  return ['autocapitalize', 'autocorrect']
    .map((name) => `${name}: ${source?.getAttribute(name) ?? 'not set'}`)
    .join(' | ');
};

export const markdownSpecsA27: Record<string, MarkdownSpec> = {
  'MARK-A27-F02': [
    'Split Divider Under a Finger',
    'On a touch screen the divider takes a finger up to 9px off its thin line, and a drag that the system cancels ends where it was. The arrow keys resize it too.',
    {
      value: '# Draft\n\nDrag the line between the panes.',
      attributes: [['mode', 'split']],
      events: ['war-splitratiochange'],
    },
  ],
  'MARK-A27-F07': [
    'Phone Keyboard Behaviour',
    'On a phone or tablet, prose gets sentence capitals and autocorrect, and a fenced code block gets neither. The `autocapitalize` and `autocorrect` attributes of the editor set the values used in prose.',
    {
      value: 'Some prose.\n\n```js\nconst total = 1;\n```',
      attributes: [
        ['mode', 'source'],
        ['autocapitalize', 'sentences'],
        ['autocorrect', 'on'],
      ],
      controls: [
        {
          name: 'autocapitalize',
          label: 'autocapitalize',
          type: 'select',
          default: 'sentences',
          options: choices('sentences', 'words', 'characters', 'none'),
        },
        {
          name: 'autocorrect',
          label: 'autocorrect',
          type: 'select',
          default: 'on',
          options: choices('on', 'off'),
        },
      ],
      apply: (element, values) => {
        for (const name of ['autocapitalize', 'autocorrect'])
          element.setAttribute(name, String(values[name] ?? ''));
      },
      actions: {
        'Caret in prose': (element) => element.setSelection(2),
        'Caret in code': (element) =>
          element.setSelection(element.getValue().indexOf('const')),
      },
      state: inspect,
      events: ['war-selectionchange'],
    },
  ],
  'MARK-A27-F10': [
    'Split Orientation on Tablets',
    'With `split-orientation="auto"` on a touch screen, an editor taller than it is wide puts the source above the preview; a wider one puts them side by side. The frame control only resizes the editor: with a mouse, auto does not stack.',
    {
      value: '# Draft\n\nTurn the tablet.',
      attributes: [
        ['mode', 'split'],
        ['split-orientation', 'auto'],
      ],
      controls: [
        {
          name: 'orientation',
          label: 'splitOrientation',
          type: 'select',
          default: 'auto',
          options: choices('auto', 'horizontal', 'vertical'),
        },
        {
          name: 'frame',
          label: 'Tablet frame',
          type: 'select',
          default: 'landscape',
          options: choices('landscape', 'portrait'),
        },
      ],
      apply: (element, values) => {
        element.setAttribute(
          'split-orientation',
          String(values['orientation'] ?? 'auto'),
        );
        const upright = values['frame'] === 'portrait';
        element.style.maxInlineSize = upright ? '600px' : '800px';
        element.style.blockSize = upright ? '800px' : '600px';
      },
      events: ['war-layoutchange'],
    },
  ],
  'MARK-A27-F11': [
    'Wide Tables in the Preview',
    'A wide table scrolls inside the preview, and is a tab stop only while it has something to scroll. `sticky-table-first-column` keeps the first column in view.',
    {
      value: wideTable,
      attributes: [
        ['mode', 'preview'],
        ['sticky-table-first-column', ''],
      ],
      controls: [
        {
          name: 'sticky',
          label: 'stickyTableFirstColumn',
          type: 'checkbox',
          default: true,
        },
      ],
      apply: (element, values) => {
        element.toggleAttribute(
          'sticky-table-first-column',
          values['sticky'] !== false,
        );
      },
    },
  ],
};
