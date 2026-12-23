import { css } from 'lit';

/** Stylesheet of the text area: patterns rules. */
export const textAreaPatternsStyles = css`
      .code-language-badge {
        display: inline-flex;
        align-items: center;
        padding-block: 0.1rem;
        padding-inline: var(--war-space-xs, 0.4rem);
        border: 1px solid var(--war-color-border);
        border-radius: var(--war-radius-sm, 0.25rem);
        background: var(--war-color-surface-subtle, var(--war-color-surface));
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        font-family: var(--war-font-mono, ui-monospace, monospace);
        font-size: var(--war-font-size-xs, 0.75rem);
      }

      .debug-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .data-summary,
      .loading-state,
      .partial-state,
      .invalid-state,
      .error-boundary,
      .lazy-placeholder,
      .lazy-fallback,
      .diagnostics-panel {
        display: flex;
        flex-wrap: wrap;
        align-items: center;
        justify-content: space-between;
        gap: var(--war-space-xs, 0.35rem);
        padding-block: var(--war-space-xs, 0.35rem);
        padding-inline: var(--_pad-x);
        border-block-start: 1px solid var(--war-color-border-subtle);
        font-size: var(--war-font-size-xs, 0.75rem);
        color: var(--war-color-on-surface-muted, var(--war-color-on-surface));
        background: var(--war-color-surface-subtle, var(--war-color-surface));
      }

      .error-boundary,
      .invalid-state {
        color: var(--war-color-danger, var(--war-color-on-surface));
        border-color: var(--war-color-danger, var(--war-color-border));
      }

      .partial-state,
      .lazy-fallback {
        color: var(--war-color-warning, var(--war-color-on-surface));
      }

      .loading-state {
        color: var(--war-color-primary, var(--war-color-on-surface));
      }

      .diagnostics-panel {
        flex-direction: column;
        align-items: stretch;
        font-family: var(--war-font-mono, ui-monospace, monospace);
      }

      .container.is-updating {
        transition: border-color var(--war-transition-fast, 150ms) ease,
          box-shadow var(--war-transition-fast, 150ms) ease;
        border-color: var(--war-color-primary, var(--war-color-border));
      }

      .motion-reduced .container.is-updating {
        transition: none;
      }

      @media (prefers-reduced-motion: reduce) {
        .container.is-updating {
          transition: none;
        }
      }

      :host([data-layout-tier='compact']) .counter-detail-extra,
      :host([resize-mode='compact']) .counter-detail-extra {
        display: none;
      }

      :host([data-layout-tier='compact']) .toolbar,
      :host([resize-mode='compact']) .toolbar {
        gap: var(--war-space-2xs, 0.2rem);
      }
    `;
