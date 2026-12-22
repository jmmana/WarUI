/**
 * Create, rename, delete, move, copy and download. Each one is announced by a
 * cancelable event and then handed to the provider, when it has the method.
 */
import { html, nothing } from 'lit';
import type * as Dialogs from './dialogs.js';
import { handleInnerEvent } from '../file-manager-events.js';
import type { FileManagerState } from '../file-manager-state.js';
import { isFolder } from '../file-manager-source.js';
import type { WarFileAction, WarFileItem } from '../file-manager-types.js';

/** Announces an action and runs it; the folders are read again afterwards. */
async function handleOperation(
  host: FileManagerState,
  action: WarFileAction,
  detail: unknown,
  call: (() => Promise<unknown>) | undefined,
  touched: readonly string[],
): Promise<boolean> {
  if (!host.fire(action, detail, true)) return false;
  if (!call) return true;
  host.isBusy = true;
  host.notice = undefined;
  host.requestUpdate();
  try {
    await call();
    if (host.source.isRemote)
      await Promise.all(
        [...new Set(touched)].map((id) => host.source.load(id)),
      );
    return true;
  } catch (error) {
    host.fire('error', { action, error });
    host.notice = { key: 'fileManager.actionError' };
    host.announce(host.message('fileManager.actionError'));
    return false;
  } finally {
    host.isBusy = false;
    host.requestUpdate();
  }
}

/** Why a name cannot be used, or an empty string. */
export function getNameError(
  name: string,
  siblings: readonly WarFileItem[],
  id?: string,
): string {
  if (!name) return 'fileManager.nameEmpty';
  if (/[/\\]/.test(name) || name === '.' || name === '..')
    return 'fileManager.nameInvalid';
  const lower = name.toLocaleLowerCase();
  const taken = siblings.some(
    (item) => item.id !== id && item.name.toLocaleLowerCase() === lower,
  );
  return taken ? 'fileManager.nameTaken' : '';
}

/** Ends the name being typed and gives the focus back to the content. */
function handleEditEnd(host: FileManagerState, shouldFocus: boolean): void {
  host.editing = undefined;
  host.wantsFocus = shouldFocus;
  host.requestUpdate();
}

async function handleNameCommit(
  host: FileManagerState,
  input: HTMLInputElement,
  isLeaving: boolean,
): Promise<void> {
  const edit = host.editing;
  if (!edit) return;
  const name = input.value.trim();
  const folderId = host.folderId;
  const item = edit.id === undefined ? undefined : host.source.item(edit.id);
  if (item?.name === name) return handleEditEnd(host, !isLeaving);
  const error = getNameError(name, host.source.folder(folderId).items, edit.id);
  if (error) {
    if (isLeaving) return handleEditEnd(host, false);
    host.editing = { ...edit, error };
    host.announce(host.message(error));
    host.requestUpdate();
    return;
  }
  handleEditEnd(host, !isLeaving);
  const provider = host.provider;
  if (item)
    await handleOperation(
      host,
      'rename',
      { item, name },
      provider?.rename && (() => provider.rename!(item, name)),
      [folderId],
    );
  else
    await handleOperation(
      host,
      'create-folder',
      { folderId, name },
      provider?.createFolder && (() => provider.createFolder!(folderId, name)),
      [folderId],
    );
}

function handleKeydown(host: FileManagerState, event: KeyboardEvent): void {
  event.stopPropagation();
  if (event.isComposing) return;
  if (event.key === 'Enter') {
    event.preventDefault();
    void handleNameCommit(host, event.target as HTMLInputElement, false);
  } else if (event.key === 'Escape') {
    event.preventDefault();
    handleEditEnd(host, true);
  }
}

/** The box where a name is typed, in place of the name of the item. */
export function renderEditor(host: FileManagerState, name: string) {
  const error = host.editing?.error;
  return html`<span class="editor">
    <input
      part="name-input"
      .value=${name}
      aria-label=${host.message('fileManager.newName')}
      aria-invalid=${error ? 'true' : nothing}
      aria-describedby=${error ? 'name-error' : nothing}
      @click=${handleInnerEvent}
      @dblclick=${handleInnerEvent}
      @pointerdown=${handleInnerEvent}
      @keydown=${(event: KeyboardEvent) => handleKeydown(host, event)}
      @blur=${(event: FocusEvent) =>
        void handleNameCommit(host, event.target as HTMLInputElement, true)}
    />
    ${
      error
        ? html`<span id="name-error" part="name-error"
            >${host.message(error)}</span
          >`
        : nothing
    }
  </span>`;
}

/** Opens the name box, then selects the name without its extension. */
async function setEditing(
  host: FileManagerState,
  item: WarFileItem | undefined,
): Promise<void> {
  if (item) host.focusedId = item.id;
  host.editing = { id: item?.id, error: '' };
  host.requestUpdate();
  await host.updateComplete;
  const input = host.renderRoot.querySelector<HTMLInputElement>(
    '[part="name-input"]',
  );
  input?.focus();
  const dot = item && !isFolder(item) ? item.name.lastIndexOf('.') : -1;
  input?.setSelectionRange(0, dot > 0 ? dot : input.value.length);
}

/** Moves or copies items into a folder, leaving out what cannot go there. */
export async function handleTransfer(
  host: FileManagerState,
  mode: 'move' | 'copy',
  items: readonly WarFileItem[],
  folderId: string,
): Promise<boolean> {
  const list = items.filter(
    (item) =>
      !host.source.contains(item.id, folderId) &&
      (mode === 'copy' || (host.source.parentOf(item.id) ?? '') !== folderId),
  );
  const target = host.source.item(folderId);
  if (!list.length || !host.isAllowed(mode, list)) return false;
  if (target?.permissions?.upload === false) return false;
  const provider = host.provider;
  const from = list.map((item) => host.source.parentOf(item.id) ?? '');
  const done = await handleOperation(
    host,
    mode,
    { items: list, folderId },
    provider?.[mode] && (() => provider[mode]!(list, folderId)),
    mode === 'move' ? [...from, folderId] : [folderId],
  );
  if (done && mode === 'move') host.clearSelection();
  return done;
}

/** Deletes items, once the user has confirmed. */
export async function handleDelete(
  host: FileManagerState,
  items: readonly WarFileItem[],
): Promise<void> {
  const provider = host.provider;
  const done = await handleOperation(
    host,
    'delete',
    { items },
    provider?.remove && (() => provider.remove!(items)),
    [host.folderId],
  );
  if (done) host.clearSelection();
  host.wantsFocus = true;
  host.requestUpdate();
}

async function handlePaste(host: FileManagerState): Promise<void> {
  const clipboard = host.clipboard;
  if (!clipboard) return;
  const done = await handleTransfer(
    host,
    clipboard.mode,
    clipboard.items,
    host.folderId,
  );
  if (done && clipboard.mode === 'move') host.clipboard = undefined;
}

function openDialog(
  host: FileManagerState,
  kind: 'delete' | 'move' | 'copy',
  items: WarFileItem[],
): Promise<void> {
  return host.withPart<typeof Dialogs>('dialogs', () => {
    host.dialog = { kind, items };
  });
}

/** Runs a command that changes files. */
export async function handleAction(
  host: FileManagerState,
  id: string,
  items: WarFileItem[],
): Promise<void> {
  if (id === 'paste') return handlePaste(host);
  if (id === 'create-folder') {
    if (host.isAllowed('create-folder')) await setEditing(host, undefined);
    return;
  }
  const action = id as 'rename' | 'delete' | 'move' | 'copy' | 'download';
  if (!items.length || !host.isAllowed(action, items)) return;
  if (action === 'rename') return setEditing(host, items[0]);
  if (action === 'download') {
    const provider = host.provider;
    await handleOperation(
      host,
      'download',
      { items },
      provider?.download && (() => provider.download!(items)),
      [],
    );
    return;
  }
  return openDialog(host, action, items);
}
