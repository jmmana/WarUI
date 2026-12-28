import { css, unsafeCSS } from 'lit';
import { themes } from '@warlockcode/warui-themes';

/*
 * The composer's input looks as `war-text-area` did and takes the same
 * `--war-text-area-*` and `--war-textarea-*` variables.
 */

/** The font `war-text-area` falls back to. */
const FONT_STACK = unsafeCSS(
  `system-ui,-apple-system,'Segoe UI',Roboto,'Noto Sans','PingFang SC','Hiragino Sans','Yu Gothic','Malgun Gothic',sans-serif`,
);

/** Colors used when the page defines no `--war-color-*`. */
const getFallbackList = (palette: Record<string, string>) =>
  [
    'surface',
    'on-surface',
    'on-surface-muted',
    'on-disabled',
    'disabled',
    'border',
    'border-subtle',
    'primary',
    'focus-ring',
  ]
    .map((name) => `--_theme-${name}:${palette[name]};`)
    .join('');

const getTokenText = (name: string, color: string) =>
  `var(--war-text-area-${name},var(--war-textarea-${name},var(--war-color-${color},var(--_theme-${color}))))`;

const getToken = (name: string, color: string) =>
  unsafeCSS(getTokenText(name, color));

export const composerInputStyles = css`
  ${unsafeCSS(
    `:host{color-scheme:light dark;${getFallbackList(themes.light)}}@media (prefers-color-scheme:dark){:host{${getFallbackList(themes.dark)}}}`,
  )}
  .field {
    flex: 1 1 auto;
    min-inline-size: 0;
    display: flex;
    flex-direction: column;
    gap: var(--war-text-area-gap, var(--war-space-xs, 0.25rem));
    color: ${getToken('color', 'on-surface')};
    font-family: var(
      --war-text-area-font-family,
      var(--war-font-family, ${FONT_STACK})
    );
  }
  .field label {
    color: ${getToken('label-color', 'on-surface')};
    font-family: var(
      --war-text-area-label-font-family,
      var(--war-font-family, ${FONT_STACK})
    );
    font-size: var(
      --war-text-area-label-font-size,
      var(--war-font-size-sm, 0.875rem)
    );
    font-weight: var(
      --war-text-area-label-font-weight,
      var(--war-font-weight-semibold, 600)
    );
    line-height: var(--war-line-height-tight, 1.25);
  }
  .box {
    display: flex;
    position: relative;
    /* The room the empty prefix and suffix of war-text-area took. */
    padding-inline: var(
      --war-text-area-padding-x,
      var(--war-textarea-padding-x, var(--war-space-md, 0.75rem))
    );
    border: var(
        --war-text-area-border-width,
        var(--war-textarea-border-width, var(--war-border-width, 1px))
      )
      solid ${getToken('border-color', 'border')};
    border-radius: var(
      --war-text-area-radius,
      var(--war-textarea-radius, var(--war-radius-md, 0.5rem))
    );
    background: var(
      --war-text-area-bg,
      var(--war-textarea-bg, var(--war-color-surface, var(--_theme-surface)))
    );
    box-shadow: var(--war-text-area-shadow, var(--war-elevation-none, none));
  }
  .box:hover {
    border-color: ${getToken('hover-border-color', 'on-surface-muted')};
  }
  .box:has(textarea:focus-visible) {
    border-color: ${getToken('focus-border-color', 'primary')};
    outline: var(
        --war-text-area-focus-ring-width,
        var(--war-textarea-focus-ring-width, var(--war-focus-width, 2px))
      )
      solid ${getToken('focus-ring-color', 'focus-ring')};
    outline-offset: var(
      --war-text-area-focus-ring-offset,
      var(--war-textarea-focus-ring-offset, 1px)
    );
  }
  .box:has(textarea:disabled) {
    background: ${getToken('disabled-bg', 'disabled')};
    border-color: ${getToken('disabled-border-color', 'border-subtle')};
    opacity: var(--war-opacity-disabled, 0.72);
    cursor: not-allowed;
  }
  textarea {
    box-sizing: border-box;
    flex: 1 1 auto;
    min-inline-size: 0;
    inline-size: 100%;
    margin: 0;
    padding: var(
        --war-text-area-padding-y,
        var(--war-textarea-padding-y, var(--war-space-sm, 0.5rem))
      )
      var(
        --war-text-area-padding-x,
        var(--war-textarea-padding-x, var(--war-space-md, 0.75rem))
      );
    border: 0;
    border-radius: inherit;
    outline: none;
    resize: vertical;
    background: transparent;
    color: ${getToken('color', 'on-surface')};
    font-family: inherit;
    font-size: var(--war-font-size-md, 1rem);
    font-weight: var(
      --war-text-area-font-weight,
      var(--war-font-weight-normal, 400)
    );
    line-height: var(--war-line-height-normal, 1.5);
    overflow-wrap: anywhere;
    scrollbar-width: thin;
  }
  @media (pointer: coarse) {
    /* iOS zooms the page when a focused field has smaller text. */
    textarea {
      font-size: 16px;
    }
  }
  textarea::placeholder {
    color: var(
      --war-text-area-placeholder-color,
      var(--war-color-on-surface-muted, var(--_theme-on-surface-muted))
    );
  }
  textarea:disabled {
    cursor: not-allowed;
    color: var(
      --war-text-area-disabled-color,
      var(--war-color-on-disabled, var(--_theme-on-disabled))
    );
  }
  @media (forced-colors: active) {
    .box:has(textarea:focus-visible) {
      outline: 2px solid Highlight;
      border-color: Highlight;
    }
    .box:has(textarea:disabled) {
      border-style: dashed;
      border-color: GrayText;
    }
  }
  button {
    position: absolute;
    inset-block-end: 0;
    inset-inline-end: 0;
    z-index: 1;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    inline-size: 24px;
    block-size: 24px;
    padding: 0;
    border: 0;
    background: transparent;
    color: inherit;
    cursor: ns-resize;
    touch-action: none;
  }
  button:focus-visible {
    outline: 2px solid var(--war-color-primary, var(--_theme-primary));
    outline-offset: -2px;
  }
  button span {
    inline-size: 0.625rem;
    block-size: 0.625rem;
    border-inline-end: 2px solid;
    border-block-end: 2px solid;
    opacity: 0.7;
  }
`;

