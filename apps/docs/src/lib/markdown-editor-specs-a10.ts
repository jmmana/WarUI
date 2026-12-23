import type { MarkdownSpec } from './markdown-editor-specs.js';

export const markdownSpecsA10: Record<string, MarkdownSpec> = {
  'MARK-A10-F03': [
    'Incremental Block-Level Rendering',
    'With `incrementalPreview` only the blocks that changed are built again, also after an insertion. `war-previewrender` lists them in `changedBlocks`.',
    {
      value: '# Title\n\nFirst paragraph.\n\nSecond paragraph.\n',
      attributes: [['mode', 'split']],
      actions: {
        'Insert a block at the top': (e) => {
          e.setValue(`New paragraph.\n\n${e.getValue()}`);
        },
        'Edit the last block': (e) => {
          e.setValue(e.getValue().replace('Second', 'Last'));
        },
        'Full or incremental': (e) => {
          e['incrementalPreview'] = !e['incrementalPreview'];
        },
      },
      events: ['war-previewrender'],
    },
  ],
  'MARK-A10-F05': [
    'Preview Layout Modes',
    'Split, source and preview modes. With the tabs fallback a narrow editor shows one pane at a time under two tabs (arrow keys move between them), and widening it brings both back. `war-layoutchange` and `war-modechange` give the `reason`.',
    {
      attributes: [
        ['mode', 'split'],
        ['narrow-fallback', 'tabs'],
      ],
      actions: {
        'Narrow or wide': (e) => {
          e.style.width = e.style.width ? '' : '360px';
        },
        'Side by side or stacked': (e) => {
          e['splitOrientation'] =
            e['splitOrientation'] === 'vertical' ? 'auto' : 'vertical';
        },
        'Source only': (e) => {
          e.setMode('source');
        },
        'Preview only': (e) => {
          e.setMode('preview');
        },
        Split: (e) => {
          e.setMode('split');
        },
      },
      events: ['war-layoutchange', 'war-modechange', 'war-splitratiochange'],
    },
  ],
};
