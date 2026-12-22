import type { WarTextAreaAttachmentsChangeDetail } from './text-area-event-types.js';
import { nothing, html, type TemplateResult } from 'lit';
import { formatByteSize } from './text-area-editing-helpers.js';
import { getMessage } from './text-area-i18n-messages.js';
import { applyEditedValue } from './text-area-value-commit.js';
import { handleRevokeCreatedObjectUrls } from './text-area-attachments-add.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Updates alternative text for an image attachment (and syncs inline marker if any). */
export function setAttachmentAlt(
  host: WarTextAreaHost,
  id: string,
  alt: string,
): boolean {
  const idx = host.attachments.findIndex((item) => item.id === id);
  if (idx === -1) return false;
  const prev = host.attachments[idx]!;
  const cleanAlt = alt.trim();
  const updatedMarker = prev.inlineMarker
    ? prev.inlineMarker.replace(/^!\[[^\]]*\]/, `![${cleanAlt || prev.name}]`)
    : undefined;

  host.attachments = host.attachments.map((item) =>
    item.id === id
      ? {
          ...item,
          alt: cleanAlt,
          ...(updatedMarker ? { inlineMarker: updatedMarker } : {}),
        }
      : item,
  );

  if (
    prev.inlineMarker &&
    updatedMarker &&
    host.value.includes(prev.inlineMarker)
  ) {
    const nextVal = host.value.replace(prev.inlineMarker, updatedMarker);
    applyEditedValue(
      host,
      nextVal,
      nextVal.length,
      nextVal.length,
      'programmatic',
      {
        groupKind: 'discrete',
      },
    );
  }

  host.editingAltAttachmentId = null;
  host.altDraftText = '';
  host.announce(getMessage(host, 'textAreaAttachmentAltSaved'));
  host.emit<WarTextAreaAttachmentsChangeDetail>(
    'text-area-attachments-change',
    { attachments: [...host.attachments] },
  );
  return true;
}

/** Removes a pending attachment by ID and revokes any generated preview URL. */
export function handleRemoveAttachment(
  host: WarTextAreaHost,
  id: string,
): void {
  const target = host.attachments.find((item) => item.id === id);
  if (!target) return;
  if (target.previewUrl && host.createdObjectUrls.has(target.previewUrl)) {
    try {
      URL.revokeObjectURL(target.previewUrl);
    } catch {
      // Ignore cleanup errors.
    }
    host.createdObjectUrls.delete(target.previewUrl);
  }
  host.attachments = host.attachments.filter((item) => item.id !== id);
  if (host.editingAltAttachmentId === id) {
    host.editingAltAttachmentId = null;
    host.altDraftText = '';
  }
  host.emit<WarTextAreaAttachmentsChangeDetail>(
    'text-area-attachments-change',
    { attachments: [...host.attachments] },
  );
}

/** Clears all pending attachments and revokes generated preview URLs. */
export function handleClearAttachments(host: WarTextAreaHost): void {
  if (host.attachments.length === 0) return;
  handleRevokeCreatedObjectUrls(host);
  host.attachments = [];
  host.editingAltAttachmentId = null;
  host.altDraftText = '';
  host.emit<WarTextAreaAttachmentsChangeDetail>(
    'text-area-attachments-change',
    { attachments: [] },
  );
}

/** Render attachments for the text area. @exception default-path */
export function renderAttachments( host: WarTextAreaHost, ): typeof nothing | TemplateResult<1> {
  if (host.attachments.length === 0) return nothing;
  return html`<div
      part="attachments"
      class="attachments-bar"
      role="list"
      aria-label=${getMessage(host, 'textAreaAttachmentsLabel')}
    >
      ${host.attachments.map((att) => {
        const isImage = Boolean(
          att.type?.startsWith('image/') || att.previewUrl);
        const isEditingAlt = host.editingAltAttachmentId === att.id;
        return html`<span
        part="attachment-chip"
        class=${`attachment-chip ${att.status === 'error' ? 'is-error' : ''}`}
        role="listitem"
      >
        ${renderAttachmentPreview(host, att, isImage)}
        <span>${att.name}</span>
        <span class="option-meta">(${formatByteSize(att.size)})</span>
        ${att.status === 'error' && att.error
          ? html`<span class="option-meta">${att.error}</span>`
          : nothing}
        ${renderAttachmentAltInput(host, att, isImage, isEditingAlt)}
        ${renderActionBtn(host, att)}
      </span>`;
      })}
    </div>`;
}

/** Render the attachment preview section. */
function renderAttachmentPreview(host: WarTextAreaHost, att: { id: string; name: string; size: number; type?: string; file?: File; previewUrl?: string; alt?: string; status?: "pending" | "uploading" | "uploaded" | "error"; error?: string; inlineMarker?: string; }, isImage: boolean): TemplateResult<1> | typeof nothing {
  return isImage && att.previewUrl
          ? html`<img
                part="attachment-preview"
                class="attachment-preview"
                src=${att.previewUrl}
                alt=${att.alt || att.name || getMessage(host, 'textAreaImageDefaultAlt')}
              />`
          : nothing;
}

/** Render the attachment alt input section. */
function renderAttachmentAltInput(host: WarTextAreaHost, att: { id: string; name: string; size: number; type?: string; file?: File; previewUrl?: string; alt?: string; status?: "pending" | "uploading" | "uploaded" | "error"; error?: string; inlineMarker?: string; }, isImage: boolean, isEditingAlt: boolean): TemplateResult<1> | typeof nothing {
  return isImage && !host.disabled && !host.readOnly
          ? isEditingAlt
            ? html`<span class="attachment-alt-editor">
                  <input
                    type="text"
                    part="attachment-alt-input"
                    class="inline-mini-input"
                    aria-label=${getMessage( host, 'textAreaAttachmentAltLabel', {
                      name: att.name,
                    }, )}
                    placeholder=${getMessage(host, 'textAreaAttachmentAltPlaceholder')}
                    .value=${host.altDraftText}
                    @input=${(e: Event) => { host.altDraftText = (e.target as HTMLInputElement).value;
                    }}
                    @keydown=${(e: KeyboardEvent) => {
                      if (e.key === 'Enter') {
                        e.preventDefault(); host.setAttachmentAlt(att.id, host.altDraftText);
                      } else if (e.key === 'Escape') {
                        e.preventDefault(); host.editingAltAttachmentId = null;
                      }
                    }}
                  />
                  <button
                    type="button"
                    class="action-btn"
                    @click=${() => host.setAttachmentAlt(att.id, host.altDraftText)}
                  >
                    ✓
                  </button>
                </span>`
            : html`<button
                  type="button"
                  part="attachment-alt-button"
                  class="action-btn"
                  aria-label=${getMessage(host, 'textAreaAttachmentAltLabel', {
                    name: att.name,
                  })}
                  @click=${() => { host.editingAltAttachmentId = att.id; host.altDraftText = att.alt ?? '';
                  }}
                >
                  ${getMessage(host, 'textAreaAttachmentAltButton')}
                </button>`
          : nothing;
}

/** Render the action btn section. */
function renderActionBtn(host: WarTextAreaHost, att: { id: string; name: string; size: number; type?: string; file?: File; previewUrl?: string; alt?: string; status?: "pending" | "uploading" | "uploaded" | "error"; error?: string; inlineMarker?: string; }): TemplateResult<1> | typeof nothing {
  return !host.disabled && !host.readOnly
          ? html`<button
                type="button"
                class="action-btn"
                aria-label=${getMessage(host, 'textAreaRemoveAttachment', {
                  name: att.name,
                })}
                @click=${() => host.removeAttachment(att.id)}
              >
                ×
              </button>`
          : nothing;
}

