/** What a row shows while it is edited, and its marks afterwards. */
import { html, nothing, type TemplateResult } from 'lit';
import { getNameLength } from './tree-view-edit-rules.js';
import type { EditContext, EditSession } from './tree-view-edit-session.js';
import type {
  WarTreeEditError,
  WarTreeEditorContext,
  WarTreeEditorTemplate,
} from './tree-view-edit-types.js';

export interface EditorActions {
  input(value: string): void;
  compose(isComposing: boolean, value: string): void;
  keydown(event: KeyboardEvent): void;
  blur(event: FocusEvent): void;
  commit(): void;
  cancel(): void;
  retry(): void;
  /** A template threw: the plain input takes its place. */
  fail(error: unknown): void;
}

/** The id of the error message of one edit. */
export const getMessageId = (session: EditSession) =>
  `war-tree-error-${session.editId}`;
const getCounterId = (session: EditSession) =>
  `war-tree-count-${session.editId}`;

const handleStop = (event: Event) => event.stopPropagation();

function getTemplate(
  context: EditContext,
  session: EditSession,
): WarTreeEditorTemplate | null | undefined {
  const { host } = context;
  return host.editorFor?.(session.item) ?? host.editorTemplate;
}

function renderInput(
  context: EditContext,
  session: EditSession,
  actions: EditorActions,
): TemplateResult {
  const { host } = context;
  const node = context.getNode(session.key)!;
  const max = host.editRules?.maxLength;
  const described = [
    session.error ? getMessageId(session) : '',
    max === undefined ? '' : getCounterId(session),
  ]
    .filter(Boolean)
    .join(' ');
  const language = (session.item as { lang?: unknown }).lang;
  const value = (event: Event) => (event.target as HTMLInputElement).value;
  return html`<input
    part="editor-input"
    type="text"
    autocomplete="off"
    spellcheck="false"
    aria-label=${host.message('treeView.editName', {
      label: host.data.label(node),
    })}
    aria-invalid=${session.error ? 'true' : nothing}
    aria-describedby=${described || nothing}
    aria-busy=${session.isChecking || session.isSaving ? 'true' : nothing}
    aria-readonly=${session.isSaving ? 'true' : nothing}
    ?readonly=${session.isSaving}
    dir=${host.getAttribute('dir') ?? nothing}
    lang=${typeof language === 'string' ? language : nothing}
    .value=${session.value}
    @input=${(event: Event) => actions.input(value(event))}
    @compositionstart=${(event: Event) => actions.compose(true, value(event))}
    @compositionend=${(event: Event) => actions.compose(false, value(event))}
  />`;
}

function renderControl(
  context: EditContext,
  session: EditSession,
  actions: EditorActions,
) {
  const template = getTemplate(context, session);
  if (!template) return renderInput(context, session, actions);
  const editor: WarTreeEditorContext = {
    value: session.value,
    setValue: (value) => actions.input(value),
    commit: () => actions.commit(),
    cancel: () => actions.cancel(),
    node: session.item,
    error: session.error,
  };
  try {
    return template(editor);
  } catch (error) {
    actions.fail(error);
    return renderInput(context, session, actions);
  }
}

/** The message, in the chosen presentation; hidden text for `none`. */
function renderError(
  context: EditContext,
  session: EditSession,
  error: WarTreeEditError,
  actions: EditorActions,
) {
  const { host } = context;
  const mode = host.errorDisplay;
  const retry =
    error.code === 'unavailable'
      ? html`<button
          part="editor-retry"
          type="button"
          @click=${() => actions.retry()}
        >
          ${host.message('treeView.editRetry')}
        </button>`
      : nothing;
  const content =
    mode === 'custom' && host.errorTemplate
      ? host.errorTemplate({ ...error, value: session.value })
      : html`<span aria-hidden="true">⚠ </span>${error.message}`;
  return html`<span
    part="editor-error"
    class=${mode}
    id=${getMessageId(session)}
    data-code=${error.code}
    >${content} ${retry}</span
  >`;
}

/** The editor that takes the place of the label. */
export function renderEditor(
  context: EditContext,
  session: EditSession,
  actions: EditorActions,
): TemplateResult {
  const { host } = context;
  const max = host.editRules?.maxLength;
  const busy = session.isSaving || session.isChecking;
  const busyText = session.isSaving ? 'editSaving' : 'editChecking';
  return html`<span
    part="editor"
    @keydown=${(event: KeyboardEvent) => actions.keydown(event)}
    @focusout=${(event: FocusEvent) => actions.blur(event)}
    @click=${handleStop}
    @dblclick=${handleStop}
    @pointerdown=${handleStop}
    >${renderControl(context, session, actions)}${
      max === undefined
        ? nothing
        : html`<span part="editor-counter" id=${getCounterId(session)}
            >${host.message('treeView.editCounter', {
              count: getNameLength(session.value),
              max,
            })}</span
          >`
    }${
      busy
        ? html`<span part="editor-busy"
            >${host.message(`treeView.${busyText}`)}</span
          >`
        : nothing
    }${
      session.error
        ? renderError(context, session, session.error, actions)
        : nothing
    }</span
  >`;
}
