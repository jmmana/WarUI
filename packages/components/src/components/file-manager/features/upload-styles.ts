import { css } from 'lit';

export const styles = css`
  .uploads {
    border-block-start: 1px solid var(--fm-border);
    padding: 0.5rem 0.75rem;
    max-block-size: 12rem;
    overflow: auto;
    flex: none;
  }
  .uploads header {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .uploads ul {
    list-style: none;
    margin: 0;
    padding: 0;
  }
  .uploads li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    column-gap: 0.5rem;
    padding-block: 0.25rem;
  }
  .upload-name {
    flex: 1 1 8rem;
    min-inline-size: 0;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .upload-state {
    color: var(--fm-muted);
    font-size: 0.85em;
  }
  li[data-status='error'] .upload-state,
  li[data-status='rejected'] .upload-state {
    color: var(--war-color-danger, #b42318);
  }
  .uploads war-progress-bar {
    flex-basis: 100%;
  }
`;
