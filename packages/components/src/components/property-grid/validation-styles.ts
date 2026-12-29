/** Styles of the messages, the banner and the summary, added with the API. */
export const VALIDATION_STYLES = `
[part~='messages'] { grid-column: 1 / -1; font-size: 0.8125em; overflow-wrap: anywhere; min-inline-size: 0; }
[part~='messages'][data-compact] { font-size: 0.75em; line-height: 1.2; }
[part='value'] [part~='message'] { padding: 0; margin: 0; color: var(--war-color-on-surface); }
[part~='message'][data-severity='error'] .icon { color: var(--war-color-danger); }
[part~='message'][data-severity='warning'] .icon { color: var(--war-color-warning); }
[part~='message'][data-severity='info'] .icon { color: var(--war-color-primary); }
[part~='messages'] .icon { margin-inline-end: 0.35em; }
[data-placement='tooltip-only'] { position: absolute; inline-size: 1px; block-size: 1px; overflow: hidden; clip-path: inset(50%); }
[data-row]:focus-within [data-placement='tooltip-only'],
[data-row]:has([data-validation='tip']:hover) [data-placement='tooltip-only'] { position: static; inline-size: auto; block-size: auto; clip-path: none; }
[data-row][data-severity='error'] { border-inline-start: 3px solid var(--war-color-danger); }
[data-row][data-severity='warning'] { border-inline-start: 3px double var(--war-color-warning); }
[data-row][data-related], [data-row][data-depends] { outline: 2px dashed var(--war-color-warning); outline-offset: -2px; }
[data-validation='badge'] { margin-inline-start: 0.4em; font-size: 0.75em; font-weight: 600; }
[data-validation='counter'], [data-validation='pending'] { font-size: 0.75em; opacity: 0.8; }
[data-validation='pending']::before { content: ''; display: inline-block; inline-size: 0.7em; block-size: 0.7em; margin-inline-end: 0.35em; border: 2px solid currentColor; border-block-start-color: transparent; border-radius: 50%; animation: war-validation-spin 0.8s linear infinite; }
@media (prefers-reduced-motion: reduce) { [data-validation='pending']::before { animation: none; } }
@keyframes war-validation-spin { to { transform: rotate(360deg); } }
[data-validation='banner'], [data-validation='summary'] { margin: 0; padding: var(--war-space-3, 0.75rem); border: 1px solid var(--war-color-danger); overflow-wrap: anywhere; }
[data-validation='summary'] ul { margin: 0; padding-inline-start: 1.2em; max-block-size: 16rem; overflow: auto; }
[data-validation='summary'] button { background: none; border: 0; padding: 0; color: inherit; font: inherit; text-align: start; text-decoration: underline; cursor: pointer; }
`;
