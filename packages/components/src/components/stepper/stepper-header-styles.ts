import { css } from 'lit';

export const stepperHeaderStyles = css`
  :host {
    display: block;
    --_dot: var(--war-stepper-marker-size, 2rem);
    --_line: var(--war-stepper-connector-color, var(--_border));
    --_fill: var(--war-stepper-connector-active-color, var(--_accent));
    --_done: var(--war-stepper-completed-color, var(--war-color-success));
    --_bad: var(--war-stepper-error-color, var(--war-color-danger));
    --_warn: var(--war-stepper-warning-color, var(--war-color-warning));
    --_ms: var(--war-stepper-duration, 0.25s);
    --_ease: var(--war-stepper-easing, ease);
  }
  :host([hidden]) {
    display: none;
  }
  .root {
    display: flex;
    flex-direction: column;
    gap: var(--_gap);
  }
  .root[data-orientation='vertical']:not([data-inline]) {
    flex-direction: row;
  }
  ol {
    display: flex;
    margin: 0;
    padding: 0;
    list-style: none;
    gap: 0.25rem;
    min-inline-size: 0;
    overflow-x: auto;
    scrollbar-width: thin;
  }
  [data-orientation='vertical'] > ol {
    flex-direction: column;
    overflow: visible;
  }
  li {
    display: flex;
    align-items: center;
    gap: 0.25rem;
    flex: 1 0 auto;
    min-inline-size: 0;
  }
  li:last-child {
    flex-grow: 0;
  }
  [data-orientation='vertical'] > ol > li {
    flex-direction: column;
    align-items: stretch;
    flex: 0 0 auto;
  }
  .header {
    display: flex;
    flex: 0 0 auto;
    align-items: center;
    gap: 0.5rem;
    padding: 0.25rem;
    border-color: transparent;
    background: transparent;
    text-align: start;
    min-block-size: var(--_target);
  }
  .header[aria-disabled='true'] {
    cursor: default;
    opacity: 0.55;
  }
  .header[data-locked] {
    cursor: default;
  }
  [data-labels='bottom'] .header,
  [data-labels='top'] .header {
    flex-direction: column;
    text-align: center;
  }
  [data-labels='top'] .header {
    flex-direction: column-reverse;
  }
  .marker {
    position: relative;
    display: inline-grid;
    place-items: center;
    flex: none;
    inline-size: var(--_dot);
    block-size: var(--_dot);
    border-radius: var(--war-stepper-marker-radius, 50%);
    border: 2px solid var(--_line);
    background: var(--_surface);
    font-weight: 600;
    transition:
      background var(--_ms) var(--_ease),
      border-color var(--_ms) var(--_ease);
  }
  [data-status='active'] > .header .marker {
    border-color: var(--_accent);
    background: var(--_accent);
    color: var(--war-color-on-primary, var(--_surface));
  }
  [data-status='completed'] > .header .marker {
    border-color: var(--_done);
  }
  [data-status='error'] > .header .marker {
    border-color: var(--_bad);
    border-radius: 0.25rem;
  }
  [data-status='warning'] > .header .marker {
    border-color: var(--_warn);
    border-style: double;
    border-width: 4px;
  }
  [data-status='skipped'] > .header .marker {
    border-style: dashed;
  }
  [data-status='active'] .label {
    font-weight: 700;
    text-decoration: underline;
    text-underline-offset: 0.25em;
  }
  .spinner {
    inline-size: 60%;
    block-size: 60%;
    border: 2px solid var(--_line);
    border-block-start-color: var(--_accent);
    border-radius: 50%;
    animation: spin 0.8s linear infinite;
  }
  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }
  .ring {
    position: absolute;
    inset: -5px;
    border-radius: 50%;
    background: conic-gradient(
      var(--_fill) calc(var(--_p) * 1%),
      transparent 0
    );
    mask: radial-gradient(
      farthest-side,
      transparent calc(100% - 3px),
      var(--_text) 0
    );
  }
  .badge {
    position: absolute;
    inset-block-start: -0.5rem;
    inset-inline-end: -0.5rem;
    padding: 0 0.3rem;
    border-radius: 999px;
    border: 1px solid var(--_bad);
    background: var(--_surface);
    color: var(--_text);
    font-size: 0.7rem;
  }
  .texts {
    display: flex;
    flex-direction: column;
    overflow-wrap: break-word;
    max-inline-size: var(--war-stepper-label-width, 14rem);
  }
  .sub {
    font-size: 0.8em;
    opacity: 0.8;
  }
`;
