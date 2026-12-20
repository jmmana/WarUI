import { css } from 'lit';

/** Styles of the pivot grid: host, scroller, table and cell. */
export const pivotGridBaseStyles = css`
    :host {
      --_surface: var(--war-pivot-surface, var(--war-color-surface, Canvas));
      --_text: var(--war-pivot-text, var(--war-color-on-surface, CanvasText));
      --_muted: var(
        --war-pivot-muted,
        var(--war-color-on-surface-muted, GrayText)
      );
      --_border: var(--war-pivot-border, var(--war-color-border, ButtonBorder));
      --_accent: var(--war-pivot-accent, var(--war-color-primary, Highlight));
      --_indent: var(--war-pivot-indent, 1rem);
      display: block;
      color: var(--_text);
      font-size: var(--war-pivot-font-size, 0.9rem);
      font-family: var(--war-pivot-font-family, inherit);
    }
    :host([hidden]) {
      display: none;
    }
    .scroller {
      overflow: auto;
      max-block-size: var(--war-pivot-height, 28rem);
      border: var(--war-pivot-border-width, 1px) solid var(--_border);
      border-radius: var(--war-pivot-radius, 0);
      box-shadow: var(--war-pivot-shadow, none);
      background: var(--_surface);
    }
    table {
      border-collapse: separate;
      border-spacing: 0;
      min-inline-size: 100%;
    }
    th,
    td {
      padding: var(--war-pivot-space-y, 0.25rem)
        var(--war-pivot-space-x, 0.5rem);
      border-block-end: var(--war-pivot-border-width, 1px) solid var(--_border);
      border-inline-end: var(--war-pivot-border-width, 1px) solid var(--_border);
      white-space: nowrap;
    }
    thead th {
      position: relative;
      z-index: 1;
      background: var(--_surface);
      font-weight: 600;
      text-align: center;
    }
    tbody th {
      text-align: start;
      font-weight: 500;
      background: var(--_surface);
    }
    tbody th[data-kind='subtotal'],
    tbody th[data-kind='grand'],
    td[data-kind='grand'] {
      font-weight: 700;
    }
    td {
      text-align: end;
      font-variant-numeric: tabular-nums;
    }
    td.cf-good {
      background: color-mix(
        in srgb,
        var(--war-color-success, Highlight) 22%,
        var(--_surface)
      );
    }
    td.cf-warning {
      background: color-mix(
        in srgb,
        var(--war-color-warning, Mark) 28%,
        var(--_surface)
      );
    }
    td.cf-bad {
      background: color-mix(
        in srgb,
        var(--war-color-error, Highlight) 22%,
        var(--_surface)
      );
    }
    td.cf-neutral {
      background: color-mix(in srgb, var(--_muted) 14%, var(--_surface));
    }
    td.has-bar {
      --_bar-dir: to right;
      background-image: linear-gradient(
        var(--_bar-dir),
        transparent var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%)),
        transparent
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%))
      );
    }
    td.has-bar[data-bar-fill='gradient'] {
      background-image: linear-gradient(
        var(--_bar-dir),
        color-mix(
            in srgb,
            var(--war-pivot-bar-color, var(--_accent)) 20%,
            transparent
          )
          var(--war-pivot-bar-start, 0%),
        var(--war-pivot-bar-color, var(--_accent))
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%)),
        transparent
          calc(var(--war-pivot-bar-start, 0%) + var(--war-pivot-bar-size, 0%))
      );
    }
    td.has-bar[data-bar-dir='rtl'] {
      --_bar-dir: to left;
    }
    :host(:dir(rtl)) td.has-bar[data-bar-dir='context'] {
      --_bar-dir: to left;
    }
    .cf-icon {
      display: inline-flex;
      align-items: center;
      margin-inline-end: 0.25rem;
      color: inherit;
    }
    td[data-empty] {
      color: var(--_muted);
    }
`;
