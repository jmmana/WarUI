import type { TemplateResult } from 'lit';
import { getButtonInitials } from './get-button-initials.js';
import { html } from 'lit';

/** Renders the button avatar. */
export function renderButtonAvatar(
  src: string | undefined,
  name: string,
  failed: boolean,
  onError: () => void,
): TemplateResult {
  const initials = getButtonInitials(name);
  return html`<span part="avatar" aria-hidden="true"
    >${
      src && !failed
        ? html`<img src=${src} alt="" draggable="false" @error=${onError} />`
        : initials ||
          html`<svg viewBox="0 0 24 24" fill="currentColor" focusable="false">
            <path
              d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 8a8 8 0 0 1 16 0Z"
            />
          </svg>`
    }</span
  >`;
}
