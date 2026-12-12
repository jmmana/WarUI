import {
  markdownSample,
  type MarkdownEditorElement,
} from './markdown-editor-kit.js';
import type { MarkdownSpec } from './markdown-editor-specs.js';

void markdownSample;
export type { MarkdownEditorElement };

export const markdownSpecsA01: Record<string, MarkdownSpec> = {
  'MARK-A01-F01': [
    'Basic Uncontrolled Editor with Initial Content',
    "The user can type freely. The 'Show current value' panel reflects the latest text when clicked. Changing the defaultValue knob after mount does not overwrite user edits. Only the Reset button, which remounts the editor, applies a new defaultValue.",
    {
      actions: {
        Reset: (e) => e.reset(),
        'Show current value': (e) => {
          e.dataset['shown'] = e.getValue();
        },
      },
    },
  ],
  'MARK-A01-F02': [
    'Placeholder Text',
    'The placeholder text appears in a muted style while the editor is empty. It hides on the first character and returns after the content is fully deleted. In split mode, the preview pane shows the placeholder only when placeholderInPreview is enabled. The placeholder is rendered literally, so markdown in it is not interpreted.',
    {
      value: '',
      props: {
        placeholder: 'Write something in **markdown**...',
        placeholderInPreview: true,
      },
      actions: {
        Clear: (e) => e.setValue(''),
        Split: (e) => {
          e.setMode('split');
        },
      },
    },
  ],
  'MARK-A01-F03': [
    'Controlled Value Binding',
    "Typing updates the state panel instantly. When the limit toggle is on, keystrokes that exceed the limit are rejected and the content stays unchanged. When Freeze is on, typing produces no visible change. 'Append timestamp' updates the editor without moving the caret, unless the caret was at the end.",
    {
      props: { value: 'Controlled text' },
      actions: {
        Append: (e) => {
          e.value = `${e.getValue()}!`;
        },
        Freeze: (e) => {
          e.value = e.getValue();
        },
      },
      state: (e) => JSON.stringify({ value: e.getValue() }),
    },
  ],
  'MARK-A01-F04': [
    'Source Mode (Raw Markdown Editing)',
    'Text appears exactly as stored. Highlighting colours markdown tokens without changing the characters. The Tab key inserts the configured indentation, and Escape followed by Tab moves focus out. Toggling wrapping reflows lines without changing the content.',
    {
      props: { sourceHighlighting: true, tabSize: 2 },
      actions: {
        'Toggle wrapping': (e) => {
          e.lineWrapping = !e.lineWrapping;
        },
        'Tab size 4': (e) => {
          e.tabSize = 4;
        },
        Tabs: (e) => {
          e.insertSpaces = false;
        },
      },
    },
  ],
  'MARK-A01-F05': [
    'WYSIWYG (Rich) Mode',
    'Formatting is visible inline. Typing and basic shortcuts (bold/italic) produce the matching markdown in the output panel. Inline HTML and unknown extensions appear as clearly marked raw islands that are not silently changed.',
    {
      attributes: [['mode', 'wysiwyg']],
      actions: {
        'Show markdown': (e) => {
          e.dataset['md'] = e.getValue();
        },
        'Read-only islands': (e) => {
          e.unsupportedSyntaxStrategy = 'read-only-island';
        },
      },
    },
  ],
  'MARK-A01-F06': [
    'Preview-Only Mode',
    'The output looks like the published article. No caret or editing affordances are shown. Links are focusable and activate per the setting. Switching back to source restores the editing state.',
    {
      attributes: [['mode', 'preview']],
      actions: {
        'Source mode': (e) => {
          e.setMode('source');
        },
      },
    },
  ],
  'MARK-A01-F07': [
    'Read-Only Mode',
    'The caret can be placed and text selected and copied. Typing, paste, cut, drop and formatting shortcuts do nothing. Each blocked attempt is logged via onEditAttempt. Turning readOnly off resumes editing at the same caret position.',
    {
      attributes: [['readonly', true]],
      actions: {
        'Toggle read-only': (e) => {
          e.readOnly = !e.readOnly;
        },
      },
      events: ['war-editattempt', 'war-change'],
    },
  ],
  'MARK-A01-F08': [
    'Split-Pane Live Preview',
    'Each keystroke in the source updates the preview after a short delay. The preview pane is not editable. Swapping position mirrors the layout without losing focus or the caret.',
    {
      attributes: [['mode', 'split']],
      actions: {
        'Preview first': (e) => {
          e.previewPosition = 'start';
        },
        'Preview last': (e) => {
          e.previewPosition = 'end';
        },
      },
    },
  ],
  'MARK-A01-F09': [
    'Mode Switcher: Controlled and Uncontrolled Mode',
    'Clicking the tabs switches modes instantly. When controlled, the external buttons drive the mode and the tabs reflect it. When the veto is on, switching to preview is cancelled and the tab stays on the previous mode.',
    {
      actions: {
        Source: (e) => {
          e.setMode('source');
        },
        Rich: (e) => {
          e.setMode('wysiwyg');
        },
        Split: (e) => {
          e.setMode('split');
        },
        Preview: (e) => {
          e.setMode('preview');
        },
        'Hide switcher': (e) => {
          e.showModeSwitcher = false;
        },
      },
    },
  ],
  'MARK-A01-F10': [
    'Lossless Content Preservation Across Mode Switches',
    'After cycling through all modes, the diff panel shows no changes. After editing one word in WYSIWYG, the diff shows only that word changed, with all other style choices intact.',
    {
      actions: {
        'Cycle every mode': (e) => {
          for (const m of ['wysiwyg', 'split', 'preview', 'source'])
            e.setMode(m);
        },
      },
      state: (e) => `length: ${e.getValue().length} | mode: ${e.getMode()}`,
    },
  ],
  'MARK-A01-F11': [
    'Caret and Selection Preservation Across Modes',
    'After switching, the same text is highlighted in the new mode and the offsets panel is unchanged. A caret inside link URL syntax maps to the link text in rich mode and returns to the original offset when switching back.',
    {
      actions: {
        'Select word': (e) => e.setSelection(2, 9),
        Rich: (e) => {
          e.setMode('wysiwyg');
        },
        Source: (e) => {
          e.setMode('source');
        },
      },
      state: (e) => JSON.stringify(e.getSelection()),
    },
  ],
  'MARK-A01-F12': [
    'Scroll Position Preservation Across Modes',
    'After switching, the indicator shows the same block at the top in the new mode. With the caret strategy, the caret line is kept in view. With the ratio strategy, the proportional position is kept.',
    {
      props: { scrollAnchorStrategy: 'top-block' },
      actions: {
        'Scroll to line 5': (e) => e.setScrollState({ line: 5 }),
        Preview: (e) => {
          e.setMode('preview');
        },
        Source: (e) => {
          e.setMode('source');
        },
      },
      state: (e) => JSON.stringify(e.getScrollState()),
    },
  ],
  'MARK-A01-F13': [
    'Resizable Split Divider',
    'Dragging the divider resizes the panes smoothly. Arrow keys on the focused divider adjust the ratio in 5% steps. Double-click resets to the default. Panes never shrink below the minimum size.',
    {
      attributes: [['mode', 'split']],
      props: { defaultSplitRatio: 0.5, minPaneSize: 120 },
      actions: {
        'Ratio 30%': (e) => {
          e.splitRatio = 0.3;
        },
        'Ratio 70%': (e) => {
          e.splitRatio = 0.7;
        },
      },
      events: ['war-splitratiochange', 'war-splitratioinput'],
    },
  ],
  'MARK-A01-F14': [
    'Synchronized Scrolling in Split Mode',
    'Scrolling the source keeps the corresponding block at the same relative position in the preview. With both directions enabled, scrolling the preview moves the source without a feedback loop. Percentage mode visibly drifts around images, for comparison.',
    {
      attributes: [['mode', 'split']],
      actions: {
        'Toggle sync': (e) => {
          e.syncScroll = !e.syncScroll;
        },
        Proportional: (e) => {
          e.syncScrollMode = 'proportional';
        },
        Block: (e) => {
          e.syncScrollMode = 'block';
        },
      },
    },
  ],
  'MARK-A01-F15': [
    'Split Orientation and Responsive Collapse',
    'Decreasing the width crosses the breakpoint: auto orientation switches to vertical, then to the fallback. Content, caret and scroll are preserved through each layout change. onLayoutChange reports each transition.',
    {
      attributes: [['mode', 'split']],
      actions: {
        Horizontal: (e) => {
          e.splitOrientation = 'horizontal';
        },
        Vertical: (e) => {
          e.splitOrientation = 'vertical';
        },
        Auto: (e) => {
          e.splitOrientation = 'auto';
        },
        'Tabs fallback': (e) => {
          e.narrowFallback = 'tabs';
        },
      },
      events: ['war-layoutchange'],
    },
  ],
  'MARK-A01-F16': [
    'Live Preview Update Strategy',
    'The meter shows lower per-keystroke cost with incremental rendering. Debounce delays updates until typing pauses. Manual mode only updates when Refresh is pressed. A stale indicator appears in the preview while an update is pending.',
    {
      attributes: [['mode', 'split']],
      props: { previewUpdate: 'debounce', previewDebounceMs: 300 },
      actions: {
        Immediate: (e) => {
          e.previewUpdate = 'immediate';
        },
        Manual: (e) => {
          e.previewUpdate = 'manual';
        },
        Refresh: (e) => {
          e.refreshPreview();
        },
      },
      events: ['war-previewrender'],
    },
  ],
  'MARK-A01-F17': [
    'Disabled State',
    'While disabled, Tab skips the editor and the switcher, the pointer cannot place a caret, and styling is muted. After re-enabling, the previous caret and selection are restored when the editor regains focus.',
    {
      actions: {
        Disable: (e) => {
          e.disabled = true;
        },
        Enable: (e) => {
          e.disabled = false;
        },
        'Set value': (e) => e.setValue('Written while disabled'),
      },
    },
  ],
  'MARK-A01-F18': [
    'Keyboard Shortcuts for Mode Switching and Pane Focus',
    'Pressing the shortcuts switches modes with all state preserved. F6 cycles focus between the source, preview and switcher. A rebinding takes effect immediately, and the help dialog reflects the custom bindings.',
    {
      actions: {
        'Show shortcuts': (e) => e.openShortcutHelp(),
        'Mac labels': (e) => {
          e.platform = 'mac';
        },
        'Rebind preview': (e) => {
          e.keyBindings = { modePreview: 'Mod+Shift+P' };
        },
      },
      events: ['war-shortcut', 'war-modechange'],
    },
  ],
  'MARK-A01-F19': [
    'Imperative Editor API',
    'Each button calls the method and logs the return value. setValue respects the controlled/uncontrolled contract. replaceSelection works in source and WYSIWYG. In read-only mode, mutating methods follow the documented policy (allowed by default, with an option to respect read-only).',
    {
      actions: {
        setValue: (e) => e.setValue('# Set from code'),
        'Select all': (e) => e.setSelection(0, e.getValue().length),
        'Replace selection': (e) => e.replaceSelection('**replaced**'),
        Focus: (e) => e.focus(),
        Split: (e) => {
          e.setMode('split');
        },
      },
    },
  ],
  'MARK-A01-F20': [
    'Editor Lifecycle and Change Events',
    "Typing logs onInput and onChange in a consistent order. Mode switches log onModeChange without onChange. Blur fires once when focus leaves the whole editor (not when moving between panes). API changes carry origin='api'.",
    {
      events: [
        'war-ready',
        'war-input',
        'war-change',
        'war-selectionchange',
        'war-modechange',
        'war-focus',
        'war-blur',
      ],
    },
  ],
  'MARK-A01-F21': [
    'Restricting Available Modes',
    'Unchecking a mode removes its tab and disables its shortcut. If the active mode is removed, the editor switches to the first available mode and preserves state. With a single mode, the switcher hides automatically.',
    {
      props: {
        modes: ['source', 'preview'],
        modeLabels: { source: 'Write', preview: 'Read' },
      },
      actions: {
        'All modes': (e) => {
          e.modes = ['source', 'wysiwyg', 'split', 'preview'];
        },
        'Only preview': (e) => {
          e.modes = ['preview'];
        },
      },
      events: ['war-modechange'],
    },
  ],
  'MARK-A01-F22': [
    'Undo/Redo History Shared Across Modes',
    'Edits from any mode appear in one list. Undo and redo work in any mode and restore the selection. Switching modes adds no entries. The depth limit drops the oldest entries.',
    {
      actions: {
        Undo: (e) => e.undo(),
        Redo: (e) => e.redo(),
        Rich: (e) => {
          e.setMode('wysiwyg');
        },
        Source: (e) => {
          e.setMode('source');
        },
        'Append line': (e) => e.setValue(`${e.getValue()}\nmore`),
      },
      state: (e) =>
        `undo: ${(e as unknown as { canUndo(): boolean }).canUndo()} redo: ${(e as unknown as { canRedo(): boolean }).canRedo()}`,
    },
  ],
  'MARK-A01-F23': [
    'External Value Updates During Active Editing',
    'While the user types, injected text appears without moving the caret relative to the surrounding text. An overlapping injection collapses the selection predictably. During IME composition, the update waits until the composition ends.',
    {
      props: { value: 'Alpha beta gamma' },
      actions: {
        'Insert before caret': (e) => {
          e.value = `>> ${e.getValue()}`;
        },
        'Insert after caret': (e) => {
          e.value = `${e.getValue()} <<`;
        },
        'Replace policy': (e) => {
          e.externalUpdatePolicy = 'replace';
        },
      },
    },
  ],
  'MARK-A01-F24': [
    'View State Save and Restore',
    "Switching documents saves the current view state and restores the target document's mode, caret, selection, scroll and ratio. Corrupted state is ignored gracefully with a dev warning.",
    {
      attributes: [['mode', 'split']],
      actions: {
        Save: (e) => {
          e.dataset['saved'] = JSON.stringify(e.getViewState());
        },
        Restore: (e) => {
          e.restoreViewState(JSON.parse(e.dataset['saved'] ?? 'null'));
        },
        Scramble: (e) => {
          e.setMode('source');
          e.setSelection(0, 0);
        },
      },
      state: (e) => JSON.stringify(e.getViewState()),
    },
  ],
  'MARK-A01-F25': [
    'Form Integration and Native Reset',
    'Submitting shows the payload including body. An empty required editor blocks the submit and shows a validation message linked to the editor. Reset restores the default content and default mode state.',
    {
      form: true,
      attributes: [['required', true]],
      value: '',
      actions: {
        Validate: (e) => {
          e.dataset['valid'] = String(
            (e as unknown as { checkValidity(): boolean }).checkValidity(),
          );
        },
      },
    },
  ],
  'MARK-A01-F26': [
    'IME, Bidirectional Text and Grapheme-Safe Editing Across Modes',
    'The caret never lands inside an emoji sequence. RTL paragraphs render and edit correctly in every mode. Switching modes during composition commits it first. Preview direction matches the source per paragraph with auto direction.',
    {
      value:
        'Emoji \u{1F600} e\u0301 \u0627\u0644\u0639\u0631\u0628\u064a\u0629',
      attributes: [['dir', 'auto']],
      actions: {
        'Select emoji': (e) => e.setSelection(7, 7),
        Split: (e) => {
          e.setMode('split');
        },
      },
    },
  ],
  'MARK-A01-F27': [
    'Large Document Performance Across Modes',
    'With virtualisation on, typing latency and mode-switch time stay within the documented budgets. Turning virtualisation off visibly degrades performance on the largest fixture. Caret, selection and scroll preservation still hold.',
    {
      value: Array.from(
        { length: 2000 },
        (_, i) => `Paragraph ${i} with *emphasis*.`,
      ).join('\n\n'),
      attributes: [['mode', 'split']],
      props: { virtualization: true, previewUpdate: 'debounce' },
      events: ['war-performancemark'],
    },
  ],
};
