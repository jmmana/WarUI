/** Delete confirmation, choice of a destination folder and taken names. */
import { html, nothing } from 'lit';
import { keyed } from 'lit/directives/keyed.js';
import '../../alert-dialog/war-alert-dialog.js';
import '../../modal/war-modal.js';
import '../../tree-view/war-tree-view.js';
import { handleDelete, handleTransfer } from './actions.js';
import type { WarTreeLoader } from '../../tree-view/tree-view-types.js';
import { handleInnerEvent } from '../file-manager-events.js';
import { getFolderTree, ROOT_KEY } from '../file-manager-folders.js';
import type { ConflictAnswer } from '../file-manager-names.js';
import type {
  FileConflict,
  FileDialog,
  FileManagerState,
} from '../file-manager-state.js';
import { styles as dialogStyles } from '../file-manager-dialog-styles.js';

export const styles = dialogStyles;

/** The folder chosen in each open destination dialog. */
const chosen = new WeakMap<FileDialog, string>();
/** One loader per dialog: a new one would make the tree start again. */
const loaders = new WeakMap<FileDialog, WarTreeLoader>();
/** What runs once a dialog has closed. */
const afterwards = new WeakMap<FileDialog, () => void>();

type Pick = FileDialog & { kind: 'move' | 'copy' };

async function handleClose(
  host: FileManagerState,
  dialog: FileDialog,
  event: Event,
): Promise<void> {
  event.stopPropagation();
  if (event.target !== event.currentTarget || host.dialog !== dialog) return;
  host.dialog = undefined;
  host.wantsFocus = true;
  host.requestUpdate();
  await host.updateComplete;
  afterwards.get(dialog)?.();
}

function renderDelete(
  host: FileManagerState,
  dialog: FileDialog & { kind: 'delete' },
) {
  const { items } = dialog;
  const heading =
    items.length === 1
      ? host.message('fileManager.deleteOne', { name: items[0]!.name })
      : host.message('fileManager.deleteTitle', { count: items.length });
  return html`<war-alert-dialog
    open
    intent="danger"
    heading=${heading}
    .description=${host.message('fileManager.deleteText')}
    confirm-label=${host.message('fileManager.delete')}
    cancel-label=${host.message('fileManager.cancel')}
    @war-confirm=${(event: Event) => {
      event.stopPropagation();
      void handleDelete(host, items);
    }}
    @war-after-close=${(event: Event) => void handleClose(host, dialog, event)}
    @war-before-open=${handleInnerEvent}
    @war-after-open=${handleInnerEvent}
    @war-open-change=${handleInnerEvent}
    @war-after-confirm=${handleInnerEvent}
    @war-cancel=${handleInnerEvent}
    @war-open=${handleInnerEvent}
    @war-close=${handleInnerEvent}
  ></war-alert-dialog>`;
}

function handleChoose(
  host: FileManagerState,
  dialog: Pick,
  event: CustomEvent<{ selectedKeys: string[] }>,
): void {
  event.stopPropagation();
  const key = event.detail.selectedKeys[0];
  if (key === undefined) return;
  chosen.set(dialog, key === ROOT_KEY ? '' : key);
  host.requestUpdate();
}

/** True when the chosen folder can receive the items. */
function isTarget(
  host: FileManagerState,
  dialog: Pick,
  target: string | undefined,
): target is string {
  const { items, kind } = dialog;
  return (
    target !== undefined &&
    !items.some((item) => host.source.contains(item.id, target)) &&
    (kind === 'copy' ||
      items.some((item) => (host.source.parentOf(item.id) ?? '') !== target))
  );
}

function renderFolders(host: FileManagerState, dialog: Pick) {
  const tree = getFolderTree(host);
  let load = loaders.get(dialog);
  if (!load) {
    load = tree.load(new Set(dialog.items.map((item) => item.id)));
    loaders.set(dialog, load);
  }
  return html`<war-tree-view
    part="picker"
    selection-mode="single"
    folder-icons
    label=${host.message('fileManager.folders')}
    .items=${tree.items}
    .loadChildren=${load}
    .defaultExpandedKeys=${[ROOT_KEY]}
    @war-selection-change=${(event: CustomEvent<{ selectedKeys: string[] }>) =>
      handleChoose(host, dialog, event)}
    @war-expanded-change=${handleInnerEvent}
    @war-activate=${handleInnerEvent}
    @war-load=${handleInnerEvent}
    @war-load-error=${handleInnerEvent}
  ></war-tree-view>`;
}

function renderPicker(host: FileManagerState, dialog: Pick) {
  const { items, kind } = dialog;
  const target = chosen.get(dialog);
  const isValid = isTarget(host, dialog, target);
  const confirm = (event: Event) => {
    if (!isTarget(host, dialog, target)) return;
    const modal = (event.currentTarget as HTMLElement).closest('war-modal')!;
    afterwards.set(
      dialog,
      () => void handleTransfer(host, kind, items, target),
    );
    modal.open = false;
  };
  return html`<war-modal
    open
    heading=${host.message(`fileManager.${kind}Title`)}
    @war-after-close=${(event: Event) => void handleClose(host, dialog, event)}
    @war-before-open=${handleInnerEvent}
    @war-after-open=${handleInnerEvent}
    @war-open-change=${handleInnerEvent}
    @war-before-close=${handleInnerEvent}
    @war-open=${handleInnerEvent}
    @war-close=${handleInnerEvent}
    @war-change=${handleInnerEvent}
  >
    ${renderFolders(host, dialog)}
    <button slot="footer" part="button" type="button" data-war-close>
      ${host.message('fileManager.cancel')}
    </button>
    <button
      slot="footer"
      part="button primary"
      type="button"
      aria-disabled=${isValid ? nothing : 'true'}
      @click=${confirm}
    >
      ${host.message(`fileManager.${kind}Here`)}
    </button>
  </war-modal>`;
}

/** The last question of each manager: the next one waits for it. */
const questions = new WeakMap<FileManagerState, Promise<unknown>>();

/** Asks what to do with a name that is taken. */
export function getConflictChoice(
  host: FileManagerState,
  question: { name: string; canReplace: boolean; remaining: number },
): Promise<ConflictAnswer | undefined> {
  const ask = () =>
    new Promise<ConflictAnswer | undefined>((done) => {
      host.dialog = { kind: 'conflict', ...question, done };
      host.requestUpdate();
    });
  const next = (questions.get(host) ?? Promise.resolve()).then(ask);
  questions.set(host, next);
  return next;
}

function handleAnswer(
  dialog: FileConflict,
  choice: ConflictAnswer['choice'],
  event: Event,
): void {
  const button = event.currentTarget as HTMLElement;
  if (choice === 'replace' && !dialog.canReplace) return;
  const modal = button.closest('war-modal')!;
  const all = !!modal.querySelector<HTMLInputElement>('input')?.checked;
  afterwards.set(dialog, () => dialog.done({ choice, all }));
  modal.open = false;
}

function renderChoice(
  host: FileManagerState,
  dialog: FileConflict,
  choice: ConflictAnswer['choice'],
  label: string,
) {
  const isOff = choice === 'replace' && !dialog.canReplace;
  return html`<button
    slot="footer"
    part=${choice === 'replace' ? 'button primary' : 'button'}
    type="button"
    data-choice=${choice}
    aria-disabled=${isOff ? 'true' : nothing}
    @click=${(event: Event) => handleAnswer(dialog, choice, event)}
  >
    ${host.message(`fileManager.${label}`)}
  </button>`;
}

function renderConflict(host: FileManagerState, dialog: FileConflict) {
  return html`<war-modal
    open
    heading=${host.message('fileManager.conflictTitle', { name: dialog.name })}
    @war-after-close=${(event: Event) => {
      // Closed without an answer: stop the whole operation.
      if (!afterwards.has(dialog))
        afterwards.set(dialog, () => dialog.done(undefined));
      void handleClose(host, dialog, event);
    }}
    @war-before-open=${handleInnerEvent}
    @war-after-open=${handleInnerEvent}
    @war-open-change=${handleInnerEvent}
    @war-before-close=${handleInnerEvent}
    @war-open=${handleInnerEvent}
    @war-close=${handleInnerEvent}
    @war-change=${handleInnerEvent}
  >
    <p>${host.message('fileManager.conflictText')}</p>
    ${
      dialog.remaining
        ? html`<label class="all">
            <input type="checkbox" @change=${handleInnerEvent} />
            ${host.message('fileManager.applyAll', { count: dialog.remaining })}
          </label>`
        : nothing
    }
    ${renderChoice(host, dialog, 'skip', 'skip')}
    ${renderChoice(host, dialog, 'keep', 'keepBoth')}
    ${renderChoice(host, dialog, 'replace', 'replace')}
  </war-modal>`;
}

/** The open dialog, if there is one. */
export function render(host: FileManagerState) {
  const dialog = host.dialog;
  if (!dialog) return nothing;
  if (dialog.kind === 'delete') return renderDelete(host, dialog);
  if (dialog.kind === 'conflict')
    return keyed(dialog, renderConflict(host, dialog));
  return renderPicker(host, dialog);
}
