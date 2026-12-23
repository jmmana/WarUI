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
};
