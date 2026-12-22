/** The delete confirmation and the choice of a destination folder. */
import { html, nothing } from 'lit';
import '../../alert-dialog/war-alert-dialog.js';
import '../../modal/war-modal.js';
import '../../tree-view/war-tree-view.js';
import { remove, transfer } from './actions.js';
import type { WarTreeLoader } from '../../tree-view/tree-view-types.js';
import { getFolderTree, ROOT_KEY } from '../file-manager-folders.js';
import type { FileDialog, FileManagerState } from '../file-manager-state.js';
import { styles as dialogStyles } from './dialogs-styles.js';

export const styles = dialogStyles;

/** The folder chosen in each open destination dialog. */
const chosen = new WeakMap<FileDialog, string>();
/** One loader per dialog: a new one would make the tree start again. */
const loaders = new WeakMap<FileDialog, WarTreeLoader>();

/** Events of the dialog and its content that stay inside the manager. */
const stop = (event: Event) => event.stopPropagation();

function handleClose(host: FileManagerState, event: Event): void {
  event.stopPropagation();
  if (event.target !== event.currentTarget) return;
  host.dialog = undefined;
  host.wantsFocus = true;
  host.requestUpdate();
}

function renderDelete(host: FileManagerState, dialog: FileDialog) {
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
      void remove(host, items);
    }}
    @war-after-close=${(event: Event) => handleClose(host, event)}
    @war-before-open=${stop}
    @war-after-open=${stop}
    @war-open-change=${stop}
    @war-after-confirm=${stop}
    @war-cancel=${stop}
    @war-open=${stop}
    @war-close=${stop}
  ></war-alert-dialog>`;
}

function handleChoose(
  host: FileManagerState,
  dialog: FileDialog,
  event: CustomEvent<{ selectedKeys: string[] }>,
): void {
  event.stopPropagation();
  const key = event.detail.selectedKeys[0];
  if (key === undefined) return;
  chosen.set(dialog, key === ROOT_KEY ? '' : key);
  host.requestUpdate();
}

function renderPicker(
  host: FileManagerState,
  dialog: FileDialog & { kind: 'move' | 'copy' },
) {
  const { items, kind } = dialog;
  const target = chosen.get(dialog);
  const tree = getFolderTree(host);
  let load = loaders.get(dialog);
  if (!load) {
    load = tree.load(new Set(items.map((item) => item.id)));
    loaders.set(dialog, load);
  }
  const isValid =
    target !== undefined &&
    !items.some((item) => host.source.contains(item.id, target)) &&
    (kind === 'copy' ||
      items.some((item) => (host.source.parentOf(item.id) ?? '') !== target));
  const confirm = (event: Event) => {
    if (!isValid) return;
    const modal = (event.currentTarget as HTMLElement).closest('war-modal')!;
    modal.open = false;
    void transfer(host, kind, items, target);
  };
  return html`<war-modal
    open
    heading=${host.message(`fileManager.${kind}Title`)}
    @war-after-close=${(event: Event) => handleClose(host, event)}
    @war-before-open=${stop}
    @war-after-open=${stop}
    @war-open-change=${stop}
    @war-before-close=${stop}
    @war-open=${stop}
    @war-close=${stop}
    @war-change=${stop}
  >
    <war-tree-view
      part="picker"
      selection-mode="single"
      folder-icons
      label=${host.message('fileManager.folders')}
      .items=${tree.items}
      .loadChildren=${load}
      .defaultExpandedKeys=${[ROOT_KEY]}
      @war-selection-change=${(
        event: CustomEvent<{ selectedKeys: string[] }>,
      ) => handleChoose(host, dialog, event)}
      @war-expanded-change=${stop}
      @war-activate=${stop}
      @war-load=${stop}
      @war-load-error=${stop}
    ></war-tree-view>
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

export function render(host: FileManagerState) {
  const dialog = host.dialog;
  if (!dialog) return nothing;
  return dialog.kind === 'delete'
    ? renderDelete(host, dialog)
    : renderPicker(host, dialog as FileDialog & { kind: 'move' | 'copy' });
}
