import { css, html, type TemplateResult } from 'lit';
import type { EditorBridge } from './code-editor-bridge.js';
import type { WarCodeCompletion } from './code-editor-types.js';

/** What the suggestion list shows. */
export interface CompleteState {
  status: '' | 'open' | 'loading' | 'error';
  items: WarCodeCompletion[];
  active: number;
}

export const codeEditorCompleteStyles = css`
  .popup {
    position: fixed;
    inset: auto;
    z-index: var(--war-z-index-popover, 1000);
    box-sizing: border-box;
    margin: 0;
    padding: 0.25rem;
    min-inline-size: 12rem;
    max-inline-size: min(24rem, 90vw);
    max-block-size: 14rem;
    overflow: auto;
    border: 1px solid var(--war-color-border-subtle);
    border-radius: var(--war-radius-md, 0.375rem);
    background: var(--war-color-surface);
    color: var(--war-color-on-surface);
    box-shadow: var(--war-shadow-md, 0 4px 12px rgb(0 0 0 / 0.2));
    font-size: var(--war-font-size-sm, 0.875rem);
  }
  .popup ul {
    margin: 0;
    padding: 0;
    list-style: none;
  }
  .popup li {
    display: flex;
    justify-content: space-between;
    gap: 1rem;
    padding: 0.25rem 0.5rem;
    border-radius: var(--war-radius-sm, 0.25rem);
    cursor: pointer;
    white-space: nowrap;
  }
  .popup li[aria-selected='true'] {
    background: var(--war-color-primary-container);
    color: var(--war-color-on-primary-container);
  }
  .popup small {
    overflow: hidden;
    text-overflow: ellipsis;
    opacity: 0.8;
  }
  .popup .note {
    padding: 0.25rem 0.5rem;
  }
`;

/** The list, or what stands for it while it loads or after it failed. */
export function renderCompletions(
  bridge: EditorBridge,
  state: CompleteState,
  accept: (index: number) => void,
): TemplateResult | '' {
  if (!state.status) return '';
  const note =
    state.status === 'loading'
      ? 'codeEditorLoading'
      : 'codeEditorSuggestionError';
  return html`<div class="popup" part="completions" popover="manual">
    ${state.status === 'open' ? '' : html`<div class="note">${bridge.text(note)}</div>`}
    <ul
      id="completions"
      role="listbox"
      aria-label=${bridge.text('codeEditorSuggestions')}
    >
      ${(state.status === 'open' ? state.items : []).map(
        (item, i) =>
          html`<li
            id="completion-${i}"
            role="option"
            part=${i === state.active ? 'completion active' : 'completion'}
            aria-selected=${String(i === state.active)}
            @pointerdown=${(e: Event) => e.preventDefault()}
            @click=${() => accept(i)}
          >
            <span>${item.label}</span>
            <small>${[item.kind, item.detail].filter(Boolean).join(' · ')}</small>
          </li>`,
      )}
    </ul>
  </div>`;
}
