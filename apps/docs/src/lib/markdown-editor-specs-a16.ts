import type { MarkdownSpec } from './markdown-editor-specs.js';

/** A release note with a word to search for in several shapes. */
const searchSample = `# Cat care

A cat, a Cat and a catalogue of cats. The Café and the cafe.

## Feeding the cat

- cat food
- water
`;

const outlineSample = `# Setup

Install the tool and run it.

\`\`\`sh
# a comment, not a heading
\`\`\`

## Setup

${Array.from({ length: 6 }, (_, i) => `### Step ${i + 1}\n\nDo the thing number ${i + 1}.\n`).join('\n')}`;

/** A file of the site: the preview shows no `data:` pictures. */
const tallPicture = `${import.meta.env.BASE_URL.replace(/\/$/, '')}/samples/markdown/tall-diagram.svg`;

/** Pictures and code make the preview much taller than the source. */
const tallSample = Array.from(
  { length: 4 },
  (_, i) =>
    `## Diagram ${i + 1}\n\n![Diagram](${tallPicture})\n\nA paragraph after the picture.\n`,
).join('\n');

const footnoteSample = `A claim[^a], the same one again[^a], and one without a source[^gone].

[^a]: The source of the claim.

[^spare]: Nothing refers to this one.
`;

const call = (editor: HTMLElement, name: string, ...args: unknown[]) =>
  void (editor as unknown as Record<string, (...all: unknown[]) => unknown>)[
    name
  ]!(...args);

export const markdownSpecsA16: Record<string, MarkdownSpec> = {
  'MARK-A16-F01': [
    'Find Bar in Source and Preview',
    'Press Ctrl+F (Command+F on a Mac) or use the button. Every match is marked in the source and in the preview, the current one stands out, and the count reads like "1 of 9". Enter and Shift+Enter move; Escape closes and gives the focus back.',
    {
      value: searchSample,
      attributes: [['mode', 'split']],
      actions: {
        'Open Find': (e) => call(e, 'openFind', 'cat'),
        'Next match': (e) => call(e, 'findNext'),
        'Previous match': (e) => call(e, 'findPrevious'),
        'Close Find': (e) => call(e, 'closeFind'),
      },
      events: ['war-find-change'],
    },
  ],
  'MARK-A16-F02': [
    'Search Options',
    'Four toggles next to the input: match case, whole word, ignore accents and regular expression. An invalid expression shows a message under the input, and `$1` in the replacement writes the first captured group.',
    {
      value: searchSample,
      attributes: [['mode', 'source']],
      actions: {
        'Search cafe': (e) => call(e, 'openFind', 'cafe'),
        'Search a pattern': (e) => call(e, 'openReplace'),
      },
      events: ['war-find-change'],
    },
  ],
  'MARK-A16-F03': [
    'Replace and Replace All',
    'Press Ctrl+H (Command+H on a Mac) or use the buttons. Replace writes the current match and moves to the next; Replace All writes every match as one undo step and announces how many.',
    {
      value: searchSample,
      attributes: [['mode', 'split']],
      actions: {
        'Open Replace': (e) => {
          call(e, 'openReplace');
          call(e, 'openFind', 'cat');
        },
        'Replace one': (e) => call(e, 'replaceCurrent', 'dog'),
        'Replace all': (e) => call(e, 'replaceAll', 'dog'),
        Undo: (e) => {
          e.undo();
        },
      },
      events: ['war-replace', 'war-find-change'],
    },
  ],
  'MARK-A16-F05': [
    'Document Outline',
    'With `show-outline` the headings are a list above the panes: the one you are under is marked, a click or Enter jumps both panes, and the arrows move along it. `#` lines inside code blocks stay out. The button writes a table of contents.',
    {
      value: outlineSample,
      attributes: [
        ['mode', 'split'],
        ['show-outline', ''],
      ],
      actions: {
        'Jump to the second Setup': (e) =>
          call(e, 'scrollToHeading', 'setup-1'),
        'Insert Markdown TOC': (e) => call(e, 'insertTableOfContents'),
      },
      events: ['war-outlinechange'],
    },
  ],
  'MARK-A16-F06': [
    'Go to Line and Column',
    'Press Ctrl+G (Command+G on a Mac) or use the button, type `25` or `25:10` and press Enter. A line or column outside the document goes to the nearest one.',
    {
      value: outlineSample,
      attributes: [['mode', 'split']],
      actions: {
        'Go to Line': (e) => call(e, 'openGoToLine'),
        'Jump to 9:4': (e) => call(e, 'goToLine', 9, 4),
      },
      events: ['war-selectionchange'],
    },
  ],
  'MARK-A16-F08': [
    'Preview Click to Source',
    'With `jump-to-source` a double click on a paragraph, heading, list item or table cell of the preview puts the caret on its source line. `jump-trigger` picks `dblclick`, `modifier-click` or `click`.',
    {
      value: `${outlineSample}\n| Name | Value |\n| --- | --- |\n| alpha | 1 |\n| beta | 2 |\n`,
      attributes: [
        ['mode', 'split'],
        ['jump-to-source', ''],
      ],
      actions: {
        'Double click': (e) => {
          e['jumpTrigger'] = 'dblclick';
        },
        'Modifier click': (e) => {
          e['jumpTrigger'] = 'modifier-click';
        },
        'Single click': (e) => {
          e['jumpTrigger'] = 'click';
        },
      },
      events: ['war-previewactivate'],
    },
  ],
  'MARK-A16-F09': [
    'Scroll Sync between Source and Preview',
    'Scrolling one pane moves the other, block by block, so tall pictures and long code blocks do not make them drift. `sync-scroll-direction` limits the direction and `syncScroll` turns it off.',
    {
      value: tallSample,
      attributes: [['mode', 'split']],
      actions: {
        'Toggle syncScroll': (e) => {
          e['syncScroll'] = !e['syncScroll'];
        },
        'Only source to preview': (e) => {
          e['syncScrollDirection'] = 'source-to-preview';
        },
        'Both ways': (e) => {
          e['syncScrollDirection'] = 'both';
        },
      },
      events: ['war-previewscrollsync', 'war-scrollsyncchange'],
    },
  ],
  'MARK-A16-F11': [
    'Footnote Jumping',
    'With the caret on `[^a]`, F12 or Alt+Enter goes to its definition and back to the next reference. The preview links both ways, and the outline lists references without a definition and definitions nothing uses.',
    {
      value: footnoteSample,
      attributes: [
        ['mode', 'split'],
        ['dialect', 'gfm'],
        ['show-outline', ''],
      ],
      actions: {
        'Go to definition of a': (e) => call(e, 'goToFootnoteDefinition', 'a'),
        'Go to next reference of a': (e) =>
          call(e, 'goToFootnoteReference', 'a'),
      },
      events: ['war-selectionchange'],
    },
  ],
};
