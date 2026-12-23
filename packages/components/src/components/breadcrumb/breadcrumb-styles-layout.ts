import { css } from 'lit';

/** Layout styles for WarBreadcrumb. */
export const BREADCRUMB_LAYOUT_STYLES = css`
    @media (prefers-reduced-motion: reduce) {
      :host([animate]) li {
        animation: none;
      }
    }
    :host([focus-ring='strong']) a:focus-visible,
    :host([focus-ring='strong']) button:focus-visible {
      outline: 3px solid currentColor;
      outline-offset: 2px;
      box-shadow: 0 0 0 5px Canvas;
    }
    a:focus-visible,
    button:focus-visible {
      outline: 2px solid currentColor;
      outline-offset: 2px;
    }
    a[part='link'],
    [part='ellipsis'],
    [part='menu-button'] {
      min-block-size: var(--war-breadcrumb-target-size, 0);
      display: inline-flex;
      align-items: center;
    }
    :host([contrast-mode='more']) a[part='link'],
    :host([forced-colors]) a[part='link'] {
      text-decoration: underline;
      text-underline-offset: 0.2em;
    }
    :host([contrast-mode='more']) [aria-current],
    :host([forced-colors]) [aria-current] {
      font-weight: 700;
      text-decoration: none;
      border-block-end: 2px solid currentColor;
    }
    :host([forced-colors]) a[part='link'] {
      color: LinkText;
    }
    :host([forced-colors]) [aria-current] {
      color: CanvasText;
    }
    :host([forced-colors]) nav {
      background: Canvas;
      color: CanvasText;
      forced-color-adjust: none;
    }
    :host([motion='reduced']) li {
      animation: none;
    }
    @media (prefers-reduced-motion: reduce) {
      :host(:not([respect-reduced-motion='false'])) li {
        animation: none;
      }
    }
    @media (forced-colors: active) {
      a[part='link'] {
        color: LinkText;
        text-decoration: underline;
      }
      [aria-current] {
        color: CanvasText;
        border-block-end: 2px solid currentColor;
      }
    }
    [part='tools'] {
      display: inline-flex;
      gap: 0.4em;
      margin-inline-start: 0.5em;
      position: relative;
    }
    [part='tools'] button,
    [part='menu-button'] {
      font: inherit;
      color: inherit;
      background: none;
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.25em;
      cursor: pointer;
    }
    [part='menu-button'] {
      padding-inline: 0.3em;
      margin-inline-start: 0.15em;
    }
    [part='menu-item'] {
      display: block;
      padding: 0.25em 0.5em;
      color: inherit;
      text-align: start;
      font: inherit;
      background: none;
      border: 0;
      cursor: pointer;
      text-decoration: none;
      inline-size: 100%;
    }
    [part='menu-item']:hover,
    [part='menu-item']:focus-visible {
      background: color-mix(in srgb, currentColor 12%, transparent);
    }
    [part='menu'] {
      position: absolute;
      inset-block-start: 100%;
      inset-inline-start: 0;
      z-index: 3;
      min-inline-size: 11em;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
      border-radius: 0.4em;
      padding: 0.25em;
    }
    [part='menu-status'],
    [part='menu-search'] {
      padding: 0.25em 0.5em;
      font: inherit;
    }
    [data-drop-over] {
      outline: 2px dashed currentColor;
      outline-offset: 2px;
      border-radius: 0.25em;
    }
    [part='editor'] {
      position: relative;
    }
    [part='path-input'] {
      font: inherit;
      inline-size: 100%;
      box-sizing: border-box;
    }
    [part='suggestions'] {
      position: absolute;
      z-index: 3;
      margin: 0;
      padding: 0.25em;
      list-style: none;
      inline-size: 100%;
      background: var(--war-color-surface-subtle, Canvas);
      border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
    }
    [part='shortcut-help'] {
      display: grid;
      grid-template-columns: auto 1fr;
      gap: 0.2em 1em;
      margin: 0.5em 0 0;
    }
    [part='shortcut-help'] dd {
      margin: 0;
    }
    [data-limit] {
      display: inline-block;
      max-inline-size: var(--war-breadcrumb-limit);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: bottom;
    }

    [aria-disabled='true'] {
      color: var(--war-color-text-muted, GrayText);
    }

    .visually-hidden {
      position: absolute;
      inline-size: 1px;
      block-size: 1px;
      overflow: hidden;
      clip-path: inset(50%);
      white-space: nowrap;
    }

    [part='icon'] {
      display: inline-block;
      margin-inline: 0.2em;
    }

    [data-truncate] {
      display: inline-block;
      max-inline-size: var(--war-breadcrumb-item-max-inline-size, 16ch);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      vertical-align: bottom;
    }

    [part='badge'] {
      margin-inline-start: 0.4em;
      padding-inline: 0.4em;
      border: 1px solid currentColor;
      border-radius: 1em;
    }
    [data-color='info'] {
      color: var(--war-color-info, currentColor);
    }
    [data-color='success'] {
      color: var(--war-color-success, currentColor);
    }
    [data-color='warning'] {
      color: var(--war-color-warning, currentColor);
    }
    [data-color='danger'] {
      color: var(--war-color-danger, currentColor);
    }

    [part='separator'] {
      margin-inline-end: 0.5em;
    }
`;
