import { html, nothing } from 'lit';
import { renderCaptureBody, editOps, renderEditorBody, renderViewBody } from './dialogs.js';
import { CAPTURE_KEYS } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';

/** Renders a previous or next navigation button. */
function renderNav(host: FileUploaderHost, t: (key: string) => string, delta: number, key: string, mark: string) {
  return     html`<button
type="button"
data-action=${delta < 0 ? 'previous' : 'next'}
aria-label=${t(key)}
@click=${() => {
        host.step(delta);
      }}
>
${mark}
</button>`;
}

/** Renders the body of the open dialog: capture, view or edit. */
function renderDialogBody(host: FileUploaderHost, dialog: NonNullable<FileUploaderHost['dialog']>, item: WarFileUploaderItem | undefined, url: string) {
  const t = (key: string, params?: Record<string, string>) => host.t(key, params);
  return dialog.type === 'capture'
        ? renderCaptureBody(t, dialog, (a) => void host.captureAction(a))
        : dialog.type === 'view'
          ? html`${renderViewBody(
                t,
                item?.name ?? '',
                item?.file?.type ?? '',
                url,
                dialog.text,
                dialog.zoom,
                () => {
                  host.dialog = { ...dialog, zoom: !dialog.zoom };
                },
              )}
<div class="tools">
${renderNav(host, t, -1, 'filePrevious', '‹')} ${renderNav(host, t, 1, 'fileNext', '›')}
</div>`
          : html`${renderEditorBody(
                t,
                item?.name ?? '',
                url,
                dialog.ops,
                (patch) => {
                  host.dialog = {
                    ...dialog,
                    ops: { ...dialog.ops, ...patch },
                  };
                },
              )}
<div class="tools">
<button
type="button"
data-action="apply"
?disabled=${dialog.busy}
@click=${() => {
                    host.dialog = { ...dialog, busy: true };
                    void host.applyImageOps(
                      dialog.id,
                      editOps(dialog.ops),
                    ).then(() => {
                      host.closeDialog();
                    });
                  }}
>
${t('fileApply')}
</button>
</div>`;
}

/** Executes renderDialog for WarFileUploader. */
export function renderDialog(host: FileUploaderHost) {
  const dialog = host.dialog;
  if (!dialog) return nothing;
  const t = (key: string, params?: Record<string, string>) =>
    host.t(key, params);
  const item =
    dialog.type === 'capture'
      ? undefined
      : host.items.find((i) => i.id === dialog.id);
  if (dialog.type !== 'capture' && !item) return nothing;
  const url = item?.file ? host.urlFor(item.file) : (item?.url ?? '');
  const title =
    dialog.type === 'capture'
      ? t(CAPTURE_KEYS[dialog.kind])
      : t(dialog.type === 'edit' ? 'fileEdit' : 'filePreview', {
          name: item?.name ?? '',
        });
  return html`<dialog
part="dialog"
aria-modal="true"
aria-label=${title}
@cancel=${(e: Event) => {
      e.preventDefault();
      host.closeDialog();
    }}
@keydown=${host.onDialogKey}
>
<header>
<strong>${title}</strong>
<button
type="button"
data-action="close"
aria-label=${t('fileClose')}
@click=${() => {
          host.closeDialog();
        }}
>
×
</button>
</header>
${renderDialogBody(host, dialog, item, url)}
</dialog>`;
}
