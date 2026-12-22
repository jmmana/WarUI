import { html, nothing, type TemplateResult } from 'lit';
import { getTestIdAttr } from './text-area-diagnostics.js';
import { resolveEffectiveBoxConfig } from './text-area-layout-sizing.js';
import { getMessage } from './text-area-i18n-messages.js';
import {
  handleSlotChange,
  handleSlotHasLightChild,
} from './text-area-accessibility.js';
import type { WarTextAreaHost } from './text-area-host.js';

/** Render status icon for the text area. */
export function renderStatusIcon(
  host: WarTextAreaHost,
  kind: 'error' | 'warning' | 'success',
): TemplateResult<1> {
  if (kind === 'error') {
    return html`<svg
      class="message-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <circle cx="8" cy="8" r="6.5"></circle>
      <line x1="8" y1="4.75" x2="8" y2="8.75"></line>
      <circle cx="8" cy="11.25" r="0.6" fill="currentColor"></circle>
    </svg>`;
  }
  if (kind === 'warning') {
    return html`<svg
      class="message-icon"
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      stroke-width="1.5"
      aria-hidden="true"
    >
      <path d="M8 2.25 14.25 13.25H1.75Z"></path>
      <line x1="8" y1="6.25" x2="8" y2="9.5"></line>
      <circle cx="8" cy="11.5" r="0.55" fill="currentColor"></circle>
    </svg>`;
  }
  return html`<svg
    class="message-icon"
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    stroke-width="1.5"
    aria-hidden="true"
  >
    <circle cx="8" cy="8" r="6.5"></circle>
    <polyline points="5.25 8.25 7.25 10.25 11 6"></polyline>
  </svg>`;
}

/** Render corner actions for the text area. @exception default-path */
export function renderCornerActions( host: WarTextAreaHost, box: ReturnType<typeof resolveEffectiveBoxConfig>, ): TemplateResult<1> {
  const { showClear, showCopy, showFullscreenClose, showAttach, showSend, isChat, showFullscreenEnter } = resolveCornerActionFlags(box, host);
  const showCodeLang = box.isCode;

  const actionsSlotEl = html`<slot
      name="actions"
      @slotchange=${(e: Event) => handleSlotChange(host, 'actions', e)}
    ></slot>`;

  const hasActionsContent = host.hasActionsSlot || handleSlotHasLightChild(host, 'actions');

  if (
    !showClear &&
    !showCopy &&
    !host.fullscreen &&
    !showFullscreenClose &&
    !showAttach &&
    !showSend &&
    !showCodeLang &&
    !hasActionsContent
  ) {
    return html`<div hidden>${actionsSlotEl}</div>`;
  }

  const canSend =
    !host.isEffectivelyDisabled &&
    !host.readOnly &&
    (box.isEmail || host.value.trim().length > 0 || host.attachments.length > 0);

  return html`<div
      part="actions"
      class=${`corner-actions ${isChat ? 'is-chat' : ''}`}
    >
      ${actionsSlotEl}
      ${renderCodeLanguage(host, showCodeLang)}
      ${renderClearButton(host, showClear)}
      ${renderCopyButton(host, showCopy)}
      ${ renderFullscreenButton(host, showFullscreenEnter)}
      ${renderFullscreenClose(host, showFullscreenClose)}
      ${renderAttachButton(host, showAttach)}
      ${renderSendButton(host, showSend, canSend)}
    </div>`;
}

/** Resolve the corner action flags for renderCornerActions. @exception default-path */
function resolveCornerActionFlags(box: { autoGrow: boolean; rows: number; maxRows: number | undefined; isChat: boolean; isCode: boolean; isTicket: boolean; isEmail: boolean; isBio: boolean; isInline: boolean; isCommentPreview: boolean; lineNumbers: boolean; wrap: "soft" | "hard" | "off"; copyButton: boolean; tabBehavior: "focus" | "indent"; showCount: boolean; attachable: boolean; fontFamily: string; maxLength: number | undefined; sendMode: ReturnType<typeof import("./text-area-presentation-send-keys.js").resolveSendOnEnter>; }, host: WarTextAreaHost) {
  const isChat = box.isChat;
  const showClear = host.clearable && host.value.length > 0 &&
    !host.isEffectivelyDisabled &&
    !host.readOnly;
  const showCopy =
    box.copyButton && host.value.length > 0 && !host.isEffectivelyDisabled;
  const showFullscreenEnter = host.fullscreen && !host.fullscreenOpen;
  const showFullscreenClose = host.fullscreenOpen;
  const showAttach =
    (isChat || box.attachable) &&
    !host.isEffectivelyDisabled &&
    !host.readOnly;
  const showSend = isChat || box.isEmail;
  return { showClear, showCopy, showFullscreenClose, showAttach, showSend, isChat, showFullscreenEnter };
}


/** Render the code language section. */
function renderCodeLanguage(host: WarTextAreaHost, showCodeLang: boolean): TemplateResult<1> | typeof nothing {
  return showCodeLang
        ? html`<span part="code-language" class="code-language-badge"
          >${ host.codeLanguage.trim() || getMessage(host, 'textAreaCodeLanguageDefault')}</span
        >`
        : nothing;
}


/** Render the clear button section. */
function renderClearButton(host: WarTextAreaHost, showClear: boolean): typeof nothing | TemplateResult<1> {
  return showClear
        ? html`<button
          type="button"
          part="clear-button"
          data-testid=${getTestIdAttr(host, 'clear')}
          class="action-btn"
          aria-label=${getMessage(host, 'textAreaClearButton')}
          title=${getMessage(host, 'textAreaClearButton')}
          @mousedown=${(e: MouseEvent) => e.preventDefault()}
          @click=${() => host.clear()}
        >
          ✕
        </button>`
        : nothing;
}

/** Render the copy button section. */
function renderCopyButton(host: WarTextAreaHost, showCopy: boolean): typeof nothing | TemplateResult<1> {
  return showCopy
        ? html`<button
          type="button"
          part="copy-button"
          class=${`action-btn ${host.copyState === 'copied' ? 'is-copied' : ''}`}
          aria-label=${ host.copyState === 'copied'
            ? getMessage(host, 'textAreaCopied')
            : getMessage(host, 'textAreaCopyButton')}
          title=${ host.copyState === 'copied'
            ? getMessage(host, 'textAreaCopied')
            : getMessage(host, 'textAreaCopyButton')}
          @click=${() => void host.copy()}
        >
          ${ host.copyState === 'copied'
            ? `✓ ${getMessage(host, 'textAreaCopied')}`
            : getMessage(host, 'textAreaCopyButton')}
        </button>`
        : nothing;
}

/** Render the fullscreen button section. */
function renderFullscreenButton(host: WarTextAreaHost, showFullscreenEnter: boolean): typeof nothing | TemplateResult<1> {
  return host.fullscreen
        ? html`<button
          type="button"
          part="fullscreen-button"
          class="action-btn"
          aria-label=${getMessage(host, 'textAreaFullscreenEnter')}
          title=${getMessage(host, 'textAreaFullscreenEnter')}
          ?hidden=${!showFullscreenEnter}
          ?disabled=${host.disabled}
          @click=${() => host.openFullscreen()}
        >
          ⤢
        </button>`
        : nothing;
}

/** Render the fullscreen close section. */
function renderFullscreenClose(host: WarTextAreaHost, showFullscreenClose: boolean): typeof nothing | TemplateResult<1> {
  return showFullscreenClose
        ? html`<button
          type="button"
          part="fullscreen-close"
          class="action-btn"
          aria-label=${getMessage(host, 'textAreaFullscreenExit')}
          title=${getMessage(host, 'textAreaFullscreenExit')}
          @click=${() => host.closeFullscreen()}
        >
          ✕ ${getMessage(host, 'textAreaFullscreenExit')}
        </button>`
        : nothing;
}

/** Render the attach button section. */
function renderAttachButton(host: WarTextAreaHost, showAttach: boolean): typeof nothing | TemplateResult<1> {
  return showAttach
        ? html`<button
            type="button"
            part="attach-button"
            class="action-btn"
            aria-label=${getMessage(host, 'textAreaAttachButton')}
            title=${getMessage(host, 'textAreaAttachButton')}
            @click=${() => {
              const input = host.shadowRoot?.querySelector<HTMLInputElement>(
                  'input.chat-file-input',
                );
              input?.click();
            }}
          >
            📎
          </button>
          <input
            type="file"
            class="hidden-file-input chat-file-input"
            multiple
            accept=${host.acceptFiles || nothing}
            tabindex="-1"
            aria-hidden="true"
            @change=${host.handleChatAttachChange}
          />`
        : nothing;
}

/** Render the send button section. */
function renderSendButton(host: WarTextAreaHost, showSend: boolean, canSend: boolean): typeof nothing | TemplateResult<1> {
  return showSend
        ? html`<button
          type="button"
          part="send-button"
          class="action-btn is-primary"
          aria-label=${getMessage(host, 'textAreaSendButton')}
          ?disabled=${!canSend}
          @click=${() => host.send('button')}
        >
          ${getMessage(host, 'textAreaSendButton')}
        </button>`
        : nothing;
}

