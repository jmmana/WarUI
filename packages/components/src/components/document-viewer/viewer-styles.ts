import { css } from 'lit';

export const viewerStyles = css`
  :host {
    display: block;
    min-height: 12rem;
    position: relative;
  }
  .viewer {
    position: relative;
    display: flex;
    flex-direction: column;
    min-height: inherit;
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    overflow: hidden;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: var(--war-space-xs, 0.5rem);
    padding: var(--war-space-xs, 0.5rem);
    border-bottom: var(--war-border-width, 1px) solid var(--war-color-border);
  }
  .title {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
  }
  button {
    font: inherit;
    padding: 0.25rem 0.75rem;
    border: var(--war-border-width, 1px) solid var(--war-color-border);
    border-radius: var(--war-radius-md);
    background: var(--war-color-surface);
    color: inherit;
    cursor: pointer;
  }
  .pages {
    flex: 1;
    overflow: auto;
    padding: var(--war-space-xs, 0.5rem);
  }
  .page {
    margin: 0 auto var(--war-space-xs, 0.5rem);
    max-width: 100%;
  }
  .page-image {
    display: block;
    max-width: 100%;
    height: auto;
  }
  .page-text {
    margin: 0;
    white-space: pre-wrap;
    font-family: var(--war-font-family-mono, monospace);
  }
  .empty,
  .loading,
  .error,
  .password,
  .rejection {
    padding: var(--war-space-xs, 0.5rem);
  }
  .empty {
    margin: auto;
    text-align: center;
  }
  .overlay {
    position: absolute;
    inset: 2.5rem 0 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: var(--war-space-xs, 0.5rem);
    background: var(--war-color-surface);
  }
  .overlay.over-document {
    opacity: 0.95;
  }
  .error {
    color: var(--war-color-danger);
  }
  .progress-bar {
    width: min(20rem, 80%);
  }
  .drop {
    position: absolute;
    inset: 0;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px dashed var(--war-color-focus-ring);
    background: var(--war-color-surface);
    opacity: 0.92;
  }
  .rejection {
    color: var(--war-color-danger);
    border-bottom: var(--war-border-width, 1px) solid var(--war-color-border);
  }
  .visually-hidden {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }
`;
