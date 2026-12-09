import type { WarSplitter } from '@warlockcode/warui';
import { defineKitExample } from './kit-example.js';

export const warSplitterExample = defineKitExample<WarSplitter>({
  tag: 'war-splitter',
  react: 'WarSplitter',
  events: [
    'war-resize-end',
    'war-collapse',
    'war-close',
    'war-reorder',
    'war-error',
  ],
  prepare(splitter, { el }) {
    splitter.setAttribute('label', 'Workspace');
    splitter.append(
      el('div', 'Files: src, docs, tests', {
        'data-title': 'Files',
        'data-size': '30%',
        'data-min': '80px',
        'data-collapsible': '',
      }),
      el('div', 'Editor: drag the divider or use the arrow keys.', {
        'data-title': 'Editor',
        'data-min': '120px',
      }),
    );
  },
  show: (splitter) => splitter.reset(),
});
