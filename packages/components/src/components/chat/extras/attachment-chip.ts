import { html, nothing } from 'lit';
import { type ChatAttachment, formatBytes } from './attachment-rules.js';
import type { WarChatExtraMessages } from './i18n.js';

/** What a chip needs from its list: labels, locale, text filling and the remove action. */
export interface AttachmentChipView {
  t: WarChatExtraMessages;
  tongue: string;
  fill: (template: string, values: Record<string, string | number>) => string;
  remove: (id: string) => void;
}

/** Renders one attachment chip with its progress, error and remove button. */
export function renderAttachmentChip(
  a: ChatAttachment,
  view: AttachmentChipView,
) {
  const { t } = view;
  return html`<li part="chip" data-id=${a.id}>
    <span part="name" title=${a.name}>${a.name}</span>
    <span>${formatBytes(a.size, view.tongue)}</span>
    ${
      a.progress !== undefined && !a.error
        ? html`<progress
            part="progress"
            max="1"
            .value=${a.progress}
            aria-label=${view.fill(t.uploading, {
              name: a.name,
              percent: Math.round(a.progress * 100),
            })}
          ></progress>`
        : nothing
    }
    ${
      a.error
        ? html`<span part="error" role="alert"
            >${view.fill(t.uploadFailed, { name: a.name })}</span
          >`
        : nothing
    }
    <button
      part="remove"
      type="button"
      aria-label=${view.fill(t.removeFile, { name: a.name })}
      @click=${() => view.remove(a.id)}
    >
      <span aria-hidden="true">&times;</span>
    </button>
  </li>`;
}
