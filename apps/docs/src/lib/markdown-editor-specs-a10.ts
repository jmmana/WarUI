import type { MarkdownSpec } from './markdown-editor-specs.js';

/** Puts the box of the last export under the editor. */
function showExportBox(editor: HTMLElement, ...content: Node[]): void {
  const box = editor.ownerDocument.createElement('div');
  box.dataset['role'] = 'export';
  box.append(...content);
  editor.parentElement?.querySelector('[data-role="export"]')?.remove();
  editor.after(box);
}

/** Shows the exported HTML under the editor, with a link to download it, or why there is none. */
async function showExport(
  editor: HTMLElement,
  options: Record<string, boolean>,
): Promise<void> {
  const doc = editor.ownerDocument;
  let html: string;
  try {
    html = await (
      editor as unknown as { getPreviewHtml(o: object): Promise<string> }
    ).getPreviewHtml(options);
  } catch (error) {
    // The export code is loaded on first use, so it can fail when offline.
    const message = doc.createElement('p');
    message.setAttribute('role', 'alert');
    message.textContent =
      error instanceof Error ? error.message : String(error);
    showExportBox(editor, message);
    return;
  }
  const code = doc.createElement('pre');
  code.style.cssText = 'max-block-size: 16rem; overflow: auto';
  code.tabIndex = 0;
  code.textContent = html;
  const link = doc.createElement('a');
  link.download = 'preview.html';
  link.href = `data:text/html;charset=utf-8,${encodeURIComponent(html)}`;
  link.textContent = 'Download preview.html';
  showExportBox(editor, link, code);
}

/** Long enough to scroll, with wrapped lines and tall blocks. */
const longDocument = Array.from(
  { length: 12 },
  (_, i) =>
    `## Section ${i + 1}\n\n${'A sentence long enough to wrap. '.repeat(6)}\n\n\`\`\`\nfirst\nsecond\nthird\n\`\`\`\n`,
).join('\n');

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
  'MARK-A10-F02': [
    'Debounced Rendering',
    'With a debounced preview the render waits for a pause in the typing, and `previewMaxWaitMs` caps how long an edit waits. A pause of 0 renders once a frame. `refreshPreview()` renders now.',
    {
      value: '# Draft\n',
      attributes: [
        ['mode', 'split'],
        ['preview-update', 'debounce'],
        ['preview-debounce-ms', '600'],
        ['preview-max-wait-ms', '1500'],
      ],
      actions: {
        'Typing burst': (e) => {
          let count = 0;
          const timer = setInterval(() => {
            e.setValue(`${e.getValue()}word `);
            if (++count === 20 || !e.isConnected) clearInterval(timer);
          }, 150);
        },
        'Render now': (e) => {
          e.refreshPreview();
        },
        'No pause, once a frame': (e) => {
          e['previewDebounceMs'] = 0;
        },
      },
      events: ['war-previewschedule', 'war-previewrender'],
    },
  ],
  'MARK-A10-F04': [
    'Render Lifecycle Events',
    'Each render reports `war-previewstart` and then `war-previewrender` with its duration. A render that fails reports `war-previewerror` and keeps the last good preview; `isRendering()` is true only in between.',
    {
      value: '# Title\n\nText.\n',
      attributes: [['mode', 'split']],
      actions: {
        'Make a block fail': (e) => {
          e['extensions'] = { containers: true };
          (e['registerContainer'] as (n: string, r: () => never) => void).call(
            e,
            'boom',
            () => {
              throw new Error('This block cannot be drawn.');
            },
          );
          e.setValue(`${e.getValue()}\n:::boom\n:::\n`);
        },
        Repair: (e) => {
          e.setValue('# Title\n\nFixed.\n');
        },
      },
      events: ['war-previewstart', 'war-previewrender', 'war-previewerror'],
    },
  ],
  'MARK-A10-F20': [
    'Export Preview as HTML',
    '`getPreviewHtml()` gives the preview as a fragment, or as a whole page with `standalone`, sanitised like the preview. `includeSourceMap` keeps the source attributes and `embedImages` writes the pictures into it.',
    {
      value: '# Release notes\n\n- [x] Done\n\n| Name | Count |\n| --- | ---: |\n| One | 1 |\n',
      attributes: [['mode', 'split']],
      actions: {
        Fragment: (e) => void showExport(e, {}),
        'Whole page': (e) => void showExport(e, { standalone: true }),
        'With source map': (e) =>
          void showExport(e, { includeSourceMap: true }),
        'Embed pictures': (e) => void showExport(e, { embedImages: true }),
        'Without styles': (e) =>
          void showExport(e, { standalone: true, inlineStyles: false }),
      },
    },
  ],
  'MARK-A10-F06': [
    'Source-to-Preview Scroll Sync',
    'Scrolling the source keeps the preview on the same content, block by block, also when long lines wrap or blocks are much taller than their text. `war-previewscrollsync` reports the line and the preview offset.',
    {
      value: longDocument,
      attributes: [
        ['mode', 'split'],
        ['sync-scroll-direction', 'source-to-preview'],
      ],
      actions: {
        'Scroll sync on or off': (e) => {
          e['syncScroll'] = !e['syncScroll'];
        },
        'By blocks or by percentage': (e) => {
          e['syncScrollMode'] =
            e['syncScrollMode'] === 'block' ? 'proportional' : 'block';
        },
      },
      events: ['war-previewscrollsync'],
    },
  ],
  'MARK-A10-F07': [
    'Scroll Sync in Both Directions',
    'The pane you scroll leads and the other follows, without answering back. `syncScrollLocked` lets each pane scroll on its own, and `war-scrollsyncchange` reports the lock and the direction.',
    {
      value: longDocument,
      attributes: [['mode', 'split']],
      actions: {
        'Lock or unlock': (e) => {
          e['syncScrollLocked'] = !e['syncScrollLocked'];
        },
        'Both ways': (e) => {
          e['syncScrollDirection'] = 'both';
        },
        'Source leads': (e) => {
          e['syncScrollDirection'] = 'source-to-preview';
        },
        'Preview leads': (e) => {
          e['syncScrollDirection'] = 'preview-to-source';
        },
        'No sync': (e) => {
          e['syncScrollDirection'] = 'none';
        },
      },
      events: ['war-scrollsyncchange', 'war-previewscrollsync'],
    },
  ],
  'MARK-A10-F10': [
    'Click to Locate',
    'Double-click the preview (or the trigger you choose) and the caret goes to that place in the source; `war-previewactivate` gives the line and column and can be cancelled. Links keep their click, and Alt+Enter does the same from the keyboard.',
    {
      value:
        '# Title\n\nSome words with a [link](https://example.com) in a paragraph.\n\n> - a quoted item\n> - another one\n\n- [ ] A task\n',
      attributes: [
        ['mode', 'split'],
        ['jump-to-source', ''],
      ],
      actions: {
        'Double click': (e) => {
          e['jumpTrigger'] = 'dblclick';
        },
        'Single click': (e) => {
          e['jumpTrigger'] = 'click';
        },
        'Ctrl or Command click': (e) => {
          e['jumpTrigger'] = 'modifier-click';
        },
        'Jump on or off': (e) => {
          e['jumpToSource'] = !e['jumpToSource'];
        },
      },
      events: ['war-previewactivate'],
    },
  ],
};
