/** The built-in commands, written over the markdown source. */
import {
  getLink,
  getBlockState,
  isInsideFence,
  type MdBlockKind,
  toggleBlock,
  toggleFence,
  toggleLink,
} from './md-command-blocks.js';
import {
  getLinesState,
  type MdInlineMarker,
  toggleInline,
} from './md-command-inline.js';
import type { MdState } from './md-commands.js';
import type {
  WarMarkdownEditorCommand,
  WarMarkdownEditorCommandContext,
} from './markdown-editor-command-types.js';

const getState = (context: WarMarkdownEditorCommandContext): MdState => ({
  text: context.text,
  start: context.selection.start,
  end: context.selection.end,
});

const canWrite = (context: WarMarkdownEditorCommandContext): boolean => {
  const { editor } = context;
  const mode = editor.currentMode;
  return (
    !editor.readOnly &&
    !editor.disabled &&
    (mode === 'source' || mode === 'split')
  );
};

const isInFence = (context: WarMarkdownEditorCommandContext): boolean =>
  isInsideFence(context.text, context.selection.start);

function createInline(
  id: string,
  label: string,
  marker: MdInlineMarker,
): WarMarkdownEditorCommand {
  return {
    id,
    label,
    toggle: true,
    isEnabled: canWrite,
    isActive: (context) =>
      isInFence(context) ? false : getLinesState(getState(context), marker),
    run: (context) =>
      context.replace(toggleInline(getState(context), marker)),
  };
}

function createBlock(
  id: MdBlockKind,
  label: string,
): WarMarkdownEditorCommand {
  return {
    id,
    label,
    toggle: true,
    isEnabled: canWrite,
    isActive: (context) =>
      isInFence(context) ? false : getBlockState(getState(context), id),
    run: (context) => {
      const level = (context.args as { level?: number } | undefined)?.level;
      context.replace(
        toggleBlock(getState(context), id, Math.min(6, Math.max(1, level ?? 2))),
      );
    },
  };
}

function createCode(): WarMarkdownEditorCommand {
  const inline = createInline('code', 'Code', '`');
  return {
    ...inline,
    isActive: (context) =>
      isInFence(context) || inline.isActive!(context),
    run: (context) => {
      const state = getState(context);
      const several = state.text.slice(state.start, state.end).includes('\n');
      context.replace(
        several || isInFence(context)
          ? toggleFence(state)
          : toggleInline(state, '`'),
      );
    },
  };
}

const link: WarMarkdownEditorCommand = {
  id: 'link',
  label: 'Link',
  toggle: true,
  argsSchema: { url: 'string?' },
  isEnabled: canWrite,
  isActive: (context) => !isInFence(context) && !!getLink(getState(context)),
  run: (context) => {
    const url = (context.args as { url?: string } | undefined)?.url;
    context.replace(toggleLink(getState(context), url));
  },
};

const isEditable = (context: WarMarkdownEditorCommandContext): boolean =>
  !context.editor.readOnly && !context.editor.disabled;

/** The default commands, in their toolbar order. */
export const BUILT_IN_COMMANDS: readonly WarMarkdownEditorCommand[] = [
  createInline('bold', 'Bold', '**'),
  createInline('italic', 'Italic', '*'),
  createInline('strikethrough', 'Strikethrough', '~~'),
  { ...createBlock('heading', 'Heading'), argsSchema: { level: 'number?' } },
  createBlock('quote', 'Quote'),
  createCode(),
  link,
  createBlock('bulletList', 'Bulleted list'),
  createBlock('orderedList', 'Numbered list'),
  {
    id: 'undo',
    label: 'Undo',
    shortcut: 'Mod+Z',
    isEnabled: (context) => isEditable(context) && context.editor.canUndo(),
    run: (context) => void context.editor.undo(),
  },
  {
    id: 'redo',
    label: 'Redo',
    shortcut: 'Mod+Shift+Z',
    isEnabled: (context) => isEditable(context) && context.editor.canRedo(),
    run: (context) => void context.editor.redo(),
  },
];
