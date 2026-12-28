import type { MarkdownSpec } from './markdown-editor-specs.js';

/** A release note with a word to search for in several shapes. */
const searchSample = `# Cat care

A cat, a Cat and a catalogue of cats. The Café and the cafe.

## Feeding the cat

- cat food
- water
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
};
