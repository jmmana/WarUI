import {
  markdownSample,
  type MarkdownEditorElement,
} from './markdown-editor-kit.js';
import type { MarkdownSpec } from './markdown-editor-specs.js';

void markdownSample;
export type { MarkdownEditorElement };

export const markdownSpecsA02: Record<string, MarkdownSpec> = {
  'MARK-A02-F01': [
    'CommonMark Core Rendering',
    'The preview updates as the user types. Constructs that CommonMark does not define, such as tables, stay as literal paragraph text. The raw HTML view shows clean output with no wrapper markup.',
    {
      props: { dialect: 'commonmark', mode: 'split' },
      value:
        '# Heading\n\nSetext\n===\n\n- a\n  - b\n\n> quote\nlazy\n\n| a | b |\n| - | - |\n',
      actions: {
        'Show HTML': (e) => {
          e.dataset['html'] = String(e.getHtml());
        },
      },
      events: ['war-parse'],
    },
  ],
};
