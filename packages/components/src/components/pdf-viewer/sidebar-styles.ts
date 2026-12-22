import { css } from 'lit';

export const sidebarStyles = css`
  .sidebar {
    display: flex;
    flex-direction: column;
    flex: none;
    inline-size: var(--war-pdf-viewer-sidebar-inline-size, 13rem);
    min-block-size: 0;
    border-inline-end: 1px solid var(--_border);
    background: var(--_surface);
  }
  .tabs {
    display: flex;
    align-items: center;
    padding-inline: 0.25rem;
    border-block-end: 1px solid var(--_border);
  }
  [role='tab'] {
    min-block-size: 2.5rem;
    padding: 0 0.375rem;
    border: 0;
    border-block-end: 2px solid transparent;
    background: transparent;
    cursor: pointer;
    font-size: 0.8125rem;
  }
  [role='tab'][aria-selected='true'] {
    border-block-end-color: var(--_accent);
    color: var(--_accent);
    font-weight: 600;
  }
  .close {
    margin-inline-start: auto;
  }
  .panel {
    display: flex;
    flex: 1;
    flex-direction: column;
    min-block-size: 0;
  }
  .thumbnails,
  .outline {
    flex: 1;
    margin: 0;
    overflow: auto;
    overscroll-behavior: contain;
  }
  ol,
  ul {
    list-style: none;
  }
  .thumbnails {
    display: grid;
    align-content: start;
    justify-items: center;
    gap: 0.5rem;
    padding: 0.5rem;
  }
  [data-thumbnail] {
    display: grid;
    justify-items: center;
    gap: 0.25rem;
    padding: 0.375rem;
    border: 2px solid transparent;
    border-radius: 0.375rem;
    background: transparent;
    cursor: pointer;
    font-size: 0.75rem;
  }
  [data-thumbnail][aria-current] {
    border-color: var(--_accent);
  }
  .paper {
    position: relative;
    display: block;
    overflow: hidden;
    inline-size: 120px;
    aspect-ratio: 0.707;
    background: var(--war-pdf-viewer-page-bg, #fff);
    box-shadow: 0 1px 3px rgb(0 0 0 / 30%);
  }
  .paper canvas {
    position: absolute;
    left: 50%;
    top: 50%;
    height: auto;
  }
  .outline {
    padding: 0.25rem;
  }
  .outline ul {
    margin: 0;
    padding: 0;
  }
  .outline ul ul {
    padding-inline-start: 0.75rem;
  }
  .row {
    display: flex;
    align-items: flex-start;
  }
  .twisty {
    flex: none;
    inline-size: 2rem;
    min-inline-size: 2rem;
    block-size: 2rem;
  }
  .entry {
    flex: 1;
    min-inline-size: 0;
    padding: 0.375rem 0.25rem;
    border: 0;
    border-radius: 0.25rem;
    background: transparent;
    color: inherit;
    font-size: 0.8125rem;
    text-align: start;
    text-decoration: none;
    overflow-wrap: anywhere;
    cursor: pointer;
  }
  span.entry {
    cursor: default;
  }
  .entry[aria-current] {
    color: var(--_accent);
    font-weight: 600;
  }
  .note {
    padding: 0.5rem;
    font-size: 0.8125rem;
  }
  @container (max-width: 30rem) {
    .sidebar {
      position: absolute;
      z-index: 1;
      inset-block: 0;
      inset-inline-start: 0;
      box-shadow: 0 0 12px rgb(0 0 0 / 30%);
    }
  }
`;
