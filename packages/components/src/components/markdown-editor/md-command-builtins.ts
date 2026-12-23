/** What the built-in commands do, written over the markdown source. */
import {
  getBlockState,
  getFence,
  getLink,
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

/** The behaviour of one built-in; its name and rules live in the table. */
export type BuiltInCommand = Pick<
  WarMarkdownEditorCommand,
  'run' | 'isActive' | 'argsSchema'
>;

const getState = (context: WarMarkdownEditorCommandContext): MdState => ({
  text: context.text,
  start: context.selection.start,
  end: context.selection.end,
});

const isInFence = (context: WarMarkdownEditorCommandContext): boolean =>
  isInsideFence(context.text, context.selection.start);

function createInline(marker: MdInlineMarker): BuiltInCommand {
  return {
    isActive: (context) =>
      isInFence(context) ? false : getLinesState(getState(context), marker),
    run: (context) =>
      context.replace(toggleInline(getState(context), marker)),
  };
}

function createBlock(kind: MdBlockKind): BuiltInCommand {
  return {
    isActive: (context) =>
      isInFence(context) ? false : getBlockState(getState(context), kind),
    run: (context) => {
      const level = (context.args as { level?: number } | undefined)?.level;
      context.replace(
        toggleBlock(getState(context), kind, Math.min(6, Math.max(1, level ?? 2))),
      );
    },
  };
}

const code: BuiltInCommand = {
  isActive: (context) =>
    !!getFence(context.text, context.selection.start) ||
    getLinesState(getState(context), '`'),
  run: (context) => {
    const state = getState(context);
    const isBlock =
      state.text.slice(state.start, state.end).includes('\n') ||
      !!getFence(state.text, state.start);
    context.replace(isBlock ? toggleFence(state) : toggleInline(state, '`'));
  },
};

const link: BuiltInCommand = {
  argsSchema: { url: 'string?' },
  isActive: (context) => !isInFence(context) && !!getLink(getState(context)),
  run: (context) => {
    const url = (context.args as { url?: string } | undefined)?.url;
    context.replace(toggleLink(getState(context), url));
  },
};

/** The built-in commands by id. */
export const BUILT_IN_RUNS: Readonly<Record<string, BuiltInCommand>> = {
  bold: createInline('**'),
  italic: createInline('*'),
  strikethrough: createInline('~~'),
  heading: { ...createBlock('heading'), argsSchema: { level: 'number?' } },
  quote: createBlock('quote'),
  code,
  link,
  bulletList: createBlock('bulletList'),
  orderedList: createBlock('orderedList'),
  undo: { run: (context) => void context.editor.undo() },
  redo: { run: (context) => void context.editor.redo() },
};
