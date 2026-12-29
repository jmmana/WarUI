/** Styles of the lock indicator; the built-in `Locked` text gives way to it. */
export const styles = `
:host([data-lock-indicator]) .lock { display: none; }
.war-lock-badge {
  position: absolute;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-inline-size: 1.5rem;
  min-block-size: 1.5rem;
  border: 1px solid var(--war-dash-locked-border, currentcolor);
  border-radius: var(--war-dash-radius-handle);
}
.tile[data-lock-at$='start'] > .war-lock-badge { inset-inline-start: 2px; }
.tile[data-lock-at$='end'] > .war-lock-badge { inset-inline-end: 2px; }
.tile[data-lock-at^='top'] > .war-lock-badge { inset-block-start: 2px; }
.tile[data-lock-at^='bottom'] > .war-lock-badge { inset-block-end: 2px; }
/* The panel makes room, so the mark never covers its content. */
.tile[data-lock-style='badge'][data-lock-at^='top'] { padding-block-start: 1.75rem; }
.tile[data-lock-style='badge'][data-lock-at^='bottom'] { padding-block-end: 1.75rem; }
.tile[data-lock-style='border'] {
  border: 3px dashed var(--war-dash-locked-border, currentcolor);
}
.tile[data-lock-style='border'][data-lock-kinds='static'] { border-style: double; border-width: 5px; }
.tile[data-lock-style='border'][data-lock-kinds='position'] { border-style: dotted; }
.tile[data-lock-style='border'][data-lock-kinds='size'] { border-style: solid dashed; }
/* With the border as the mark, the words stay for readers and on focus. */
.tile[data-lock-style='border'] > .war-lock-badge:not(:focus) {
  clip-path: inset(50%);
}
.war-lock-tip {
  position: absolute;
  inset-block-end: 100%;
  inset-inline-start: 0;
  display: none;
  white-space: nowrap;
  padding-inline: 0.25rem;
  background: Canvas;
  color: CanvasText;
  border: 1px solid;
}
.tile[data-lock-at$='end'] .war-lock-tip { inset-inline: auto 0; }
.tile[data-lock-at^='top'] .war-lock-tip { inset-block: 100% auto; }
.war-lock-badge:hover > .war-lock-tip,
.war-lock-badge:focus > .war-lock-tip { display: block; }
`;
