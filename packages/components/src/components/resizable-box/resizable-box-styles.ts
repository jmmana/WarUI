import { css } from 'lit';

export const resizableBoxStyles = css`
  :host {
    display: block;
    position: relative;
    box-sizing: border-box;
    --war-resi-border-width: 1px;
    --war-resi-radius: var(--_radius);
    --war-resi-border-color: var(--_border);
    --war-resi-bg: var(--_surface);
    --war-resi-handle: var(--_border);
    --war-resi-handle-active: var(--_accent);
    --war-resi-focus-ring: var(--_accent);
    --war-resi-handle-size: 10px;
    --war-resi-font-family:
      system-ui, 'Noto Sans', 'Noto Sans Arabic', 'Noto Sans CJK SC',
      'Noto Sans Devanagari', sans-serif;
  }
  :host([hidden]) {
    display: none;
  }
  .kit {
    block-size: 100%;
    inline-size: 100%;
    color: var(--_text);
    font-family: var(--war-resi-font-family);
  }
  .box {
    position: relative;
    box-sizing: border-box;
    inline-size: 100%;
    block-size: 100%;
    overflow: hidden;
    background: var(--war-resi-bg);
    border: var(--war-resi-border-width) solid var(--war-resi-border-color);
    border-radius: var(--war-resi-radius);
  }
  .box[data-variant='card'] {
    box-shadow: 0 2px 8px color-mix(in srgb, var(--_text) 20%, transparent);
  }
  .box[data-variant='ghost'] {
    background: transparent;
    border-color: transparent;
  }
  .box[data-unstyled] {
    background: none;
    border: 0;
    border-radius: 0;
    box-shadow: none;
  }
  [part='content'] {
    box-sizing: border-box;
    block-size: 100%;
    inline-size: 100%;
    overflow: auto;
    padding: var(--war-resi-padding, 0.75rem);
  }
  .kit[data-density='compact'] {
    --war-resi-padding: 0.4rem;
  }
  .kit[data-density='spacious'] {
    --war-resi-padding: 1.2rem;
  }
  .handle {
    position: absolute;
    z-index: 2;
    margin: 0;
    padding: 0;
    border: 0;
    background: transparent;
    touch-action: none;
    --_edge: var(--war-resi-handle-size);
  }
  .handle::after {
    content: '';
    position: absolute;
    background: var(--war-resi-handle);
    border-radius: 2px;
    transition: background 0.15s;
  }
  .handle:hover::after,
  .handle:focus-visible::after,
  .handle[data-active]::after {
    background: var(--war-resi-handle-active);
  }
  .handle:focus-visible {
    outline: 2px solid var(--war-resi-focus-ring);
    outline-offset: 1px;
  }
  .handle.n,
  .handle.s {
    inset-inline: var(--_edge);
    block-size: var(--_edge);
    cursor: ns-resize;
  }
  .handle.e,
  .handle.w {
    inset-block: var(--_edge);
    inline-size: var(--_edge);
    cursor: ew-resize;
  }
  .handle.n {
    top: 0;
  }
  .handle.s {
    bottom: 0;
  }
  .handle.e {
    right: 0;
  }
  .handle.w {
    left: 0;
  }
  .handle.ne,
  .handle.nw,
  .handle.se,
  .handle.sw {
    inline-size: calc(var(--_edge) * 1.6);
    block-size: calc(var(--_edge) * 1.6);
  }
  .handle.ne {
    top: 0;
    right: 0;
    cursor: nesw-resize;
  }
  .handle.nw {
    top: 0;
    left: 0;
    cursor: nwse-resize;
  }
  .handle.se {
    bottom: 0;
    right: 0;
    cursor: nwse-resize;
  }
  .handle.sw {
    bottom: 0;
    left: 0;
    cursor: nesw-resize;
  }
  .handle.n::after,
  .handle.s::after {
    inset-inline: 30%;
    block-size: 3px;
    inset-block-start: calc(50% - 1.5px);
  }
  .handle.e::after,
  .handle.w::after {
    inset-block: 30%;
    inline-size: 3px;
    inset-inline-start: calc(50% - 1.5px);
  }
  .handle.ne::after,
  .handle.nw::after,
  .handle.se::after,
  .handle.sw::after {
    inline-size: 8px;
    block-size: 8px;
    inset: auto;
  }
  .handle.se::after {
    right: 3px;
    bottom: 3px;
  }
  .handle.sw::after {
    left: 3px;
    bottom: 3px;
  }
  .handle.ne::after {
    right: 3px;
    top: 3px;
  }
  .handle.nw::after {
    left: 3px;
    top: 3px;
  }
  .box[data-handle-style='subtle'] .handle::after {
    opacity: 0.4;
  }
  .box[data-handle-style='grip'] .handle.se::after,
  .box[data-handle-style='grip'] .handle.sw::after {
    background: repeating-linear-gradient(
      135deg,
      var(--war-resi-handle) 0 2px,
      transparent 2px 4px
    );
  }
  .box[data-handle-style='grip'] .handle.e::after,
  .box[data-handle-style='grip'] .handle.w::after {
    inline-size: 4px;
    border-radius: 2px;
  }
  :host([data-war-resizing]) {
    user-select: none;
  }
  :host([data-war-resizing]) .box {
    outline: 2px solid var(--war-resi-handle-active);
  }
  [part='badge'] {
    position: absolute;
    inset-block-end: 0.4rem;
    inset-inline-start: 0.4rem;
    z-index: 3;
    padding: 0.1rem 0.4rem;
    border-radius: 4px;
    font:
      0.75rem ui-monospace,
      monospace;
    background: var(--_text);
    color: var(--_surface);
    pointer-events: none;
    unicode-bidi: isolate;
    direction: ltr;
  }
  :host([disabled]) .handle {
    display: none;
  }
  [data-touch='large'] .handle,
  :host(:not([data-fine])) .kit[data-touch='large'] .handle {
    --_edge: 24px;
  }
  @media (pointer: coarse) {
    .handle {
      --_edge: 22px;
    }
  }
  .kit[data-forced='active'] .box {
    border-color: CanvasText;
  }
  @media (forced-colors: active) {
    .box {
      border-color: CanvasText;
    }
    .handle::after {
      background: ButtonText;
    }
    .handle:focus-visible {
      outline-color: Highlight;
    }
  }
  .animated {
    transition:
      inline-size 0.2s,
      block-size 0.2s;
  }
  @media print {
    .handle,
    [part='badge'] {
      display: none;
    }
  }
`;
