import { html, nothing } from 'lit';
import { ifDefined } from 'lit/directives/if-defined.js';
import { repeat } from 'lit/directives/repeat.js';
import { formatBytes, typeLabels } from './format.js';
import { quotaState } from './server.js';
import type { WarFileUploaderItem } from './file-uploader-types.js';
import { CAPTURE_KEYS } from './file-uploader-constants.js';
import type { FileUploaderHost } from './file-uploader-host.js';
import type { WarFileUploader } from './war-file-uploader.js';

/** Executes renderQuota for WarFileUploader. */
export function renderQuota(host: FileUploaderHost) {
  const q = quotaState(
    host.quota,
    host.usedBytes + host.items.reduce((n, i) => n + (i.size ?? 0), 0),
  );
  const text = `${formatBytes(q.used, { locale: host.locale })} / ${formatBytes(q.limit, { locale: host.locale })}`;
  return html`<div
    part="quota"
    data-quota=${q.exceeded ? 'exceeded' : q.warning ? 'warning' : 'ok'}
  >
    <progress max="100" value=${q.percent} aria-label=${text}></progress>
    <span>${text}</span>
  </div>`;
}

/** Executes renderSummary for WarFileUploader. */
export function renderSummary(host: FileUploaderHost) {
  const sum = host.summaryData;
  return html`<div part="summary" data-summary>
    <progress
      max="100"
      value=${sum.progress}
      aria-label=${host.t('fileTotal', { done: String(sum.done), total: String(sum.total) })}
    ></progress>
    <span role="status"
      >${host.t('fileTotal', { done: String(sum.done), total: String(sum.total) })}</span
    >
  </div>`;
}

/** Executes renderLists for WarFileUploader. */
export function renderLists(host: FileUploaderHost) {
  const visible = host.items.filter((i) => !i.hidden);
  const list = (all: WarFileUploaderItem[]) => {
    const count = host.virtualRows;
    const virtual = count > 0 && all.length > count;
    const start = virtual
      ? Math.max(
          0,
          Math.min(
            all.length - count,
            Math.floor(host.scrolled / host.rowHeight),
          ),
        )
      : 0;
    const items = virtual ? all.slice(start, start + count) : all;
    const ul = html`<ul
      aria-label=${host.t('fileList')}
      @keydown=${host.onListKey}
      style=${
        virtual
          ? `margin:0;padding-block:${String(start * host.rowHeight)}px ${String((all.length - start - items.length) * host.rowHeight)}px`
          : nothing
      }
    >
      ${repeat(
        items,
        (item) => item.id,
        (item) => host.renderItem(item),
      )}
    </ul>`;
    return virtual
      ? html`<div
          part="viewport"
          style="overflow:auto;max-block-size:${count * host.rowHeight}px;--war-uploader-row-height:${host.rowHeight}px"
          data-virtual
          @scroll=${(e: Event) => {
            host.scrolled = (e.target as HTMLElement).scrollTop;
          }}
        >
          ${ul}
        </div>`
      : ul;
  };
  if (host.groups.length === 0) return list(visible);
  return html`${host.groups.map(
    (g) =>
      html`<section data-group=${g.id}>
        <h3>${g.label}${g.required ? ' *' : ''}</h3>
        <button
          type="button"
          data-action="browse-group"
          ?disabled=${host.disabled}
          @click=${() => {
            host.browse(g.id);
          }}
        >
          ${host.t('fileBrowse')}
        </button>
        ${list(visible.filter((i) => i.group === g.id))}
      </section>`,
  )}`;
}

/** Executes render for WarFileUploader. */
export function render(host: FileUploaderHost) {
  const labelId = `${host.uid}-label`;
  const textId = `${host.uid}-text`;
  const hintId = `${host.uid}-hint`;
  const browse = host.t('fileBrowse');
  return html`${
      host.label ? html`<div id=${labelId}>${host.label}</div>` : nothing
    }
    <button
      type="button"
      class="dropzone"
      part="dropzone"
      aria-labelledby=${host.label ? `${labelId} ${textId}` : textId}
      aria-describedby=${ifDefined(host.hint ? hintId : undefined)}
      aria-invalid=${host.rejected.length > 0 ? 'true' : 'false'}
      aria-errormessage=${ifDefined(host.rejected.length > 0 ? `${host.uid}-errors` : undefined)}
      ?data-dragging=${host.dragging}
      ?disabled=${host.disabled}
      @click=${() => {
        host.browse();
      }}
      @dragover=${host.onDragOver}
      @dragleave=${host.onDragLeave}
      @drop=${host.onDrop}
    >
      <strong id=${textId}>${browse}</strong>
      <span>${host.t('fileDrop')}</span>
    </button>
    <input
      type="file"
      hidden
      accept=${ifDefined(host.accept || undefined)}
      ?multiple=${host.multiple}
      ?webkitdirectory=${host.directory}
      capture=${ifDefined(host.capture || undefined)}
      ?disabled=${host.disabled}
      @change=${host.onChange}
    />
    ${
      host.captureModes.length > 0
        ? html`<div part="capture">
            ${host.captureModes.map(
              (kind) =>
                html`<button
                  type="button"
                  data-action="capture-${kind}"
                  ?disabled=${host.disabled}
                  @click=${() => void host.openCapture(kind)}
                >
                  ${host.t(CAPTURE_KEYS[kind])}
                </button>`,
            )}
          </div>`
        : nothing
    }
    ${host.renderDialog()} ${host.quota > 0 ? host.renderQuota() : nothing}
    ${
      host.requireConsent
        ? html`<label part="consent"
            ><input
              type="checkbox"
              data-action="consent"
              .checked=${host.consent}
              @change=${(e: Event) => {
                host.consent = (e.target as HTMLInputElement).checked;
              }}
            />
            ${host.t('fileConsent')}</label
          >`
        : nothing
    }
    ${host.showTypes && host.accept ? html`<div part="types">${typeLabels(host.accept, host.typeNames)}</div>` : nothing}
    ${host.announce || host.editable ? html`<div class="sr" role="status" aria-live="polite">${host.announcement}</div>` : nothing}
    ${host.hint ? html`<div part="hint" id=${hintId}>${host.hint}</div>` : nothing}
    ${host.pageDragging ? html`<div class="overlay" part="overlay">${host.t('fileDrop')}</div>` : nothing}
    <div role="alert" id=${`${host.uid}-errors`}>
      ${host.rejected.map(
        (entry) =>
          html`<div part="error" tabindex="-1">${entry.message}</div>`,
      )}
    </div>
    ${
      host.items.length > 0
        ? html`${host.summary ? host.renderSummary() : nothing}
            ${host.renderLists()}
            <button
              type="button"
              data-action="clear"
              ?disabled=${host.disabled}
              @click=${() => {
                host.clear();
              }}
            >
              ${host.t('fileClear')}
            </button>`
        : nothing
    }`;
}
