## Correct sizing inside modals and dialogs (GRID-A25-F16)

`createDialogLayout(dialog, gridElement, { popupContainer, settleMs,
onLayoutReady, onViewportChange })` sizes a grid inside a modal. Call
`open()` after `showModal()` and `close()` on the dialog `close` event.

Measurement uses `clientWidth` and `clientHeight`, which are layout sizes and
ignore CSS transforms such as a zoom or slide animation. Layout is finalized
only after the open transition: the first `animationend` or `transitionend`
of the dialog itself, or after the `settleMs` fallback (default 300 ms). Then
`onLayoutReady` runs and a `layoutready` event is dispatched on the grid
element, once per open. Later resizes (for example a viewport rotation) are
observed and reported through `onViewportChange`.

`open()` is idempotent and `close()` disconnects the observer, so reopening
never leaves two observers (`getObserverCount()` is 1 while open, else 0).

`popupContainer` is `'dialog'` (default), `'body'` or an element, and
`getPopupContainer()` returns it. Popups inside the dialog belong to the
modal's top layer. A popup in the body must use the Popover API
(`showPopover()`) to render above the backdrop.

Escape precedence: register each open popup with `registerPopup(element,
close)`. In the dialog `cancel` event call `handleEscape(event)`. It closes the
topmost popup and prevents the dialog from closing (`'popup'`), otherwise it
returns `'dialog'` and the dialog closes. A native modal returns focus to the
trigger on close, and the grid never traps Tab.

`fitContentWidth(contentWidth, viewportWidth)` gives the width of a
fit-content dialog: the grid's intrinsic width up to the viewport.
