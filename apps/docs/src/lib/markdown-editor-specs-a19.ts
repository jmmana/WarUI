import type { MarkdownEditorElement } from './markdown-editor-kit.js';
import type { MarkdownSpec } from './markdown-editor-specs.js';
import { check, choice } from './element-example.js';

const EVENTS = [
  'war-mode-change',
  'war-split-resize',
  'war-height-resize',
  'war-fullscreen-change',
  'war-outline-toggle',
  'war-layoutchange',
];

const LINES = Array.from({ length: 80 }, (_, i) => `Line ${i + 1}`).join('\n');

const set = (element: MarkdownEditorElement, values: object) =>
  Object.assign(element, values);

export const markdownSpecsA19: Record<string, MarkdownSpec> = {
  'MARK-A19-F01': [
    'View mode switcher',
    '`view-buttons` adds split, edit, preview and tabbed buttons; `tabbed` is a compact Write / Preview editor. The text, scroll and undo history stay across switches.',
    {
      props: { mode: undefined, viewButtons: 'split edit preview tabbed' },
      events: EVENTS,
      controls: [
        choice('mode', 'mode', 'split', ['split', 'edit', 'preview', 'tabbed']),
      ],
      apply: (e, v) => set(e, { defaultMode: String(v['mode']) }),
    },
  ],
  'MARK-A19-F02': [
    'Draggable split divider',
    'Drag the divider or use the arrow keys. Double-click or Home goes back to 50/50, and the ratio stays between 20% and 80%.',
    {
      props: { defaultMode: 'split', resizableSplit: true },
      events: EVENTS,
      actions: {
        'Reset 50/50': (e) =>
          e
            .shadowRoot!.querySelector('.divider')!
            .dispatchEvent(
              new KeyboardEvent('keydown', { key: 'Home', bubbles: true }),
            ),
      },
      state: (e) =>
        `split: ${Math.round(Number(e['currentSplitRatio']) * 100)}%`,
    },
  ],
  'MARK-A19-F03': [
    'Growing or fixed height',
    'With `auto-resize` the editor grows with its text between `min-height` and `max-height`, then scrolls inside.',
    {
      value: 'One short note',
      props: { minHeight: '120px', maxHeight: '450px' },
      controls: [check('autoResize', 'autoResize', true)],
      apply: (e, v) =>
        set(e, {
          autoResize: !!v['autoResize'],
          height: v['autoResize'] ? undefined : '240px',
        }),
      actions: {
        'Add 20 lines': (e) =>
          e.setValue(`${e.getValue()}${'\nmore'.repeat(20)}`),
      },
    },
  ],
  'MARK-A19-F04': [
    'Bottom resize grip',
    'Drag the bottom grip, or focus it and press the up and down arrows. The height stays between `min-height` and `max-height` and comes back after fullscreen.',
    {
      props: {
        resizableHeight: true,
        height: '200px',
        minHeight: '120px',
        maxHeight: '600px',
        viewButtons: 'fullscreen',
      },
      events: EVENTS,
      state: (e) => `height: ${e.offsetHeight}px`,
    },
  ],
  'MARK-A19-F05': [
    'Fullscreen',
    'The button or Ctrl/Cmd+Shift+F fills the viewport from the top layer, even inside a clipping card. Escape leaves once no bar is open.',
    {
      props: { viewButtons: 'fullscreen', height: '240px' },
      events: EVENTS,
      actions: {
        'Clip the parent': (e) =>
          set(e.parentElement!.style, {
            overflow: 'hidden',
            transform: 'translateZ(0)',
          }),
      },
    },
  ],
  'MARK-A19-F06': [
    'Sticky toolbar',
    'With `sticky-toolbar` the formatting bar stays at `sticky-offset` while the page scrolls a long editor, with a shadow while stuck.',
    {
      value: LINES,
      props: { toolbar: true, autoResize: true },
      controls: [
        check('stickyToolbar', 'stickyToolbar', true),
        choice('stickyOffset', 'stickyOffset', '0px', ['0px', '48px']),
      ],
      apply: (e, v) =>
        set(e, {
          stickyToolbar: !!v['stickyToolbar'],
          stickyOffset: String(v['stickyOffset']),
        }),
    },
  ],
  'MARK-A19-F07': [
    'Narrow editors',
    'A split editor under `mobile-breakpoint` turns into Write / Preview tabs (`auto`), stacks (`stack`) or stays side by side (`none`).',
    {
      props: { defaultMode: 'split' },
      events: EVENTS,
      controls: [
        choice('responsiveMode', 'responsiveMode', 'auto', [
          'auto',
          'stack',
          'none',
        ]),
        choice('width', 'width', '960px', ['960px', '640px', '375px']),
      ],
      apply: (e, v) => {
        set(e, { responsiveMode: String(v['responsiveMode']) });
        e.style.maxInlineSize = String(v['width']);
      },
    },
  ],
  'MARK-A19-F08': [
    'Reading width and wrapping',
    '`max-content-width` centres source and preview while the panes and scrollbars keep the full width. `word-wrap` turns soft wrapping on or off.',
    {
      props: { defaultMode: 'split' },
      controls: [
        choice('maxContentWidth', 'maxContentWidth', 'none', [
          'none',
          '65ch',
          '80ch',
        ]),
        check('wordWrap', 'wordWrap', true),
      ],
      apply: (e, v) =>
        set(e, {
          maxContentWidth: String(v['maxContentWidth']),
          wordWrap: !!v['wordWrap'],
        }),
    },
  ],
  'MARK-A19-F09': [
    'Outline and preview panes',
    'Buttons and Ctrl/Cmd+Shift+O open the outline docked at the start or end side; another button hides the preview. A narrow editor shows the outline over the text.',
    {
      props: {
        defaultMode: 'split',
        viewButtons: 'outline preview-pane',
        height: '320px',
      },
      events: EVENTS,
      controls: [
        check('showOutline', 'showOutline', false),
        choice('outlinePosition', 'outlinePosition', 'start', ['start', 'end']),
        choice('dir', 'dir', 'ltr', ['ltr', 'rtl']),
      ],
      apply: (e, v) => {
        set(e, {
          showOutline: !!v['showOutline'],
          outlinePosition: String(v['outlinePosition']),
        });
        e.setAttribute('dir', String(v['dir']));
      },
    },
  ],
  'MARK-A19-F10': [
    'Status bar',
    'Line, column, words, characters, reading time and dialect, with `status-start` and `status-end` slots for your own badges.',
    {
      controls: [
        check('showStatusBar', 'showStatusBar', true),
        check('showCursorPosition', 'showCursorPosition', true),
      ],
      apply: (e, v) => {
        set(e, {
          showStatusBar: !!v['showStatusBar'],
          showCursorPosition: !!v['showCursorPosition'],
        });
        const badge = e.ownerDocument.createElement('span');
        badge.slot = 'status-end';
        badge.textContent = 'Saved 2m ago';
        e.append(badge);
      },
    },
  ],
  'MARK-A19-F11': [
    'Touch formatting bar',
    'A bar of quick symbols with 44px targets docks above the on-screen keyboard. Here the keyboard height is simulated with `keyboard-inset`.',
    {
      props: { mobileToolbar: 'bottom' },
      controls: [
        choice('keyboardInset', 'keyboardInset', '0', ['0', '150', '300']),
      ],
      apply: (e, v) => set(e, { keyboardInset: Number(v['keyboardInset']) }),
    },
  ],
};
