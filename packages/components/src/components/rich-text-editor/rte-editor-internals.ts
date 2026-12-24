import type { ControlledAnswer } from '../../base/controlled-answer.js';
import type { RichTextCore } from './rte-core.js';
import type { RichTextSelection } from './rte-state.js';
import { richTextSchema, type RichTextNode, type RichTextSchema } from './rte-schema.js';
import type { RichTextViewMap } from './rte-view.js';
import type { WarRichTextEditorMark } from './rte-public.js';

/** Private `#` state of one WarRichTextEditor instance. */
export interface RichTextEditorInternals {
  core: RichTextCore | undefined;
  unsubscribe: (() => void)[];
  map: RichTextViewMap;
  surface: HTMLElement | null;
  ready: boolean;
  syncing: boolean;
  lastLoadError: unknown;
  compositionSel: RichTextSelection | undefined;
  compositionMarks: WarRichTextEditorMark[] | null;
  listenersOn: boolean;
  announce: string;
  toolbarSig: string;
  codeExcludes: boolean;
  builtExcludes: boolean;
  lastHighlight: string;
  valueMessage: string;
  schemaCache: RichTextSchema;
  schemaKey: unknown;
  /** The `value` or `defaultValue` that the mounted core was built from. */
  mountedRaw: unknown;
  markStateSig: string;
  markStateTimer: ReturnType<typeof setTimeout> | undefined;
  selectionListener: (() => void) | null;
  /** Controlled mode: documents sent to the app and not answered yet. */
  sentDocs: RichTextNode[];
  /** Documents given up after a silence, with the one shown instead. */
  droppedDocs: { base: RichTextNode; docs: RichTextNode[]; at: number } | undefined;
  answer: ControlledAnswer<RichTextNode> | undefined;
}

const INTERNALS = new WeakMap<object, RichTextEditorInternals>();

/** Creates the initial private state of one WarRichTextEditor instance. */
function createRichTextEditorInternals(): RichTextEditorInternals {
  return {
    core: undefined, unsubscribe: [], map: new WeakMap(), surface: null, ready: false,
    syncing: false, lastLoadError: undefined, compositionSel: undefined, compositionMarks: null,
    listenersOn: false, announce: '', toolbarSig: '', codeExcludes: true, builtExcludes: true,
    lastHighlight: '', valueMessage: '', schemaCache: richTextSchema, schemaKey: undefined,
    mountedRaw: undefined,
    markStateSig: '', markStateTimer: undefined, selectionListener: null,
    sentDocs: [], droppedDocs: undefined, answer: undefined,
  };
}

/** Returns the private state of one WarRichTextEditor, creating it on first use. */
export function getRichTextEditorInternals(element: object): RichTextEditorInternals {
  let state = INTERNALS.get(element);
  if (!state) {
    state = createRichTextEditorInternals();
    INTERNALS.set(element, state);
  }
  return state;
}
