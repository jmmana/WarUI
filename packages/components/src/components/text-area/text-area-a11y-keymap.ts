import type { WarTextAreaKeyBinding } from './text-area-a11y-types.js';

/** Returns the complete, context-aware keyboard map without hijacking reserved browser shortcuts. */
export function createKeymap(options: {
  historyEnabled: boolean;
  findEnabled: boolean;
  shortcutsEnabled: boolean;
  tabBehavior: 'focus' | 'indent';
  sendMode:
    | 'none'
    | 'enter'
    | 'shift-enter'
    | 'ctrl-enter'
    | 'meta-enter'
    | 'mod-enter';
  resizeEnabled: boolean;
  emojiPicker: boolean;
  snippetsEnabled: boolean;
  fullscreenEnabled: boolean;
  hasTooltip: boolean;
  inlineEditing: boolean;
}): readonly WarTextAreaKeyBinding[] {
  const bindings: WarTextAreaKeyBinding[] = [
    {
      id: 'type',
      keys: ['Printable keys', 'Enter', 'Backspace'],
      action: 'Edit text',
      description:
        'Type, insert new lines, and delete text natively (IME composition respected)',
      note: 'Native browser editing; never intercepted during IME composition',
    },
    {
      id: 'select',
      keys: ['Shift+ArrowKeys', 'Ctrl/Cmd+A'],
      action: 'Select text',
      description: 'Extend or select all text without dragging',
      pointerAction: 'Drag across text to select',
    },
  ];

  if (options.tabBehavior === 'indent') {
    bindings.push(
      {
        id: 'indent',
        keys: ['Tab', 'Shift+Tab'],
        action: 'Indent or outdent lines',
        description:
          'Indent or outdent selected lines; press Escape first to move focus',
      },
      {
        id: 'escape-tab',
        keys: ['Escape'],
        action: 'Release Tab focus trap',
        description:
          'Allow the next Tab key press to move focus out of the text area',
      },
    );
  } else {
    bindings.push({
      id: 'focus-next',
      keys: ['Tab', 'Shift+Tab'],
      action: 'Move focus',
      description: 'Move focus to the next or previous interactive control',
    });
  }

  if (options.historyEnabled) {
    bindings.push(
      {
        id: 'undo',
        keys: ['Ctrl/Cmd+Z'],
        action: 'Undo',
        description: 'Revert the last edit step',
      },
      {
        id: 'redo',
        keys: ['Ctrl/Cmd+Shift+Z', 'Ctrl+Y'],
        action: 'Redo',
        description: 'Reapply the last undone edit step',
      },
    );
  }

  if (options.findEnabled) {
    bindings.push({
      id: 'find',
      keys: ['Ctrl/Cmd+F', 'Ctrl/Cmd+H'],
      action: 'Find and replace',
      description: 'Open the in-field find and replace bar',
      note: 'Only active when find-enabled is set so browser find stays intact otherwise',
    });
  }

  if (options.shortcutsEnabled) {
    bindings.push(
      {
        id: 'bold',
        keys: ['Ctrl/Cmd+B'],
        action: 'Bold',
        description: 'Wrap selection with **',
      },
      {
        id: 'italic',
        keys: ['Ctrl/Cmd+I'],
        action: 'Italic',
        description: 'Wrap selection with *',
      },
      {
        id: 'code',
        keys: ['Ctrl/Cmd+E'],
        action: 'Inline code',
        description: 'Wrap selection with backticks',
      },
      {
        id: 'link',
        keys: ['Ctrl/Cmd+K'],
        action: 'Insert link',
        description: 'Wrap selection as a Markdown link',
      },
    );
  }

  if (options.sendMode !== 'none') {
    const sendKey =
      options.sendMode === 'enter'
        ? 'Enter'
        : options.sendMode === 'shift-enter'
          ? 'Shift+Enter'
          : options.sendMode === 'ctrl-enter'
            ? 'Ctrl+Enter'
            : options.sendMode === 'meta-enter'
              ? 'Cmd+Enter'
              : 'Ctrl/Cmd+Enter';
    bindings.push({
      id: 'send',
      keys: [sendKey],
      action: 'Send message',
      description: 'Submit the current message',
    });
  }

  if (options.resizeEnabled) {
    bindings.push(
      {
        id: 'resize',
        keys: ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'],
        action: 'Resize text area',
        description: 'Resize height or width when focused on the resize handle',
        pointerAction: 'Drag resize handle',
      },
      {
        id: 'resize-reset',
        keys: ['Home'],
        action: 'Reset size',
        description:
          'Restore default dimensions when focused on the resize handle',
      },
    );
  }

  if (options.hasTooltip) {
    bindings.push({
      id: 'tooltip',
      keys: ['F1', 'Alt+H'],
      action: 'Toggle tooltip',
      description: 'Show or hide tooltip details; press Escape to dismiss',
      pointerAction: 'Hover field for tooltip',
    });
  }

  if (
    options.emojiPicker ||
    options.snippetsEnabled ||
    options.fullscreenEnabled ||
    options.hasTooltip ||
    options.inlineEditing ||
    options.findEnabled
  ) {
    bindings.push({
      id: 'dismiss',
      keys: ['Escape'],
      action: 'Dismiss popup or cancel',
      description:
        'Close open menus, tooltips, find bar, or fullscreen without losing text',
    });
  }

  return bindings;
}
