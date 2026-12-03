import { renderGridCellText } from './renderer.js';

let tooltipSequence = 0;

/** Adds keyboard and pointer access to a literal-text tooltip. */
export function attachGridTooltip(
  anchor: HTMLElement,
  text: string,
): () => void {
  const document = anchor.ownerDocument;
  const tooltip = document.createElement('span');
  let id: string;
  do {
    id = `war-grid-tooltip-${++tooltipSequence}`;
  } while (document.getElementById(id));
  tooltip.id = id;
  tooltip.setAttribute('role', 'tooltip');
  tooltip.hidden = true;
  renderGridCellText(tooltip, text);
  const oldDescription = anchor.getAttribute('aria-describedby');
  anchor.setAttribute(
    'aria-describedby',
    [oldDescription, id].filter(Boolean).join(' '),
  );
  const previousTabIndex = anchor.getAttribute('tabindex');
  if (anchor.tabIndex < 0) anchor.tabIndex = 0;
  anchor.append(tooltip);

  let hovered = false;
  let focused = false;
  const refresh = () => {
    tooltip.hidden = !hovered && !focused;
  };
  const enter = () => {
    hovered = true;
    refresh();
  };
  const leave = () => {
    hovered = false;
    refresh();
  };
  const focus = () => {
    focused = true;
    refresh();
  };
  const blur = () => {
    focused = false;
    refresh();
  };
  const keydown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') tooltip.hidden = true;
  };
  anchor.addEventListener('pointerenter', enter);
  anchor.addEventListener('pointerleave', leave);
  anchor.addEventListener('focus', focus);
  anchor.addEventListener('blur', blur);
  anchor.addEventListener('keydown', keydown);
  return () => {
    tooltip.remove();
    const remaining = anchor
      .getAttribute('aria-describedby')
      ?.split(/\s+/u)
      .filter((token) => token && token !== id);
    if (remaining?.length)
      anchor.setAttribute('aria-describedby', remaining.join(' '));
    else anchor.removeAttribute('aria-describedby');
    if (previousTabIndex === null) anchor.removeAttribute('tabindex');
    else anchor.setAttribute('tabindex', previousTabIndex);
    anchor.removeEventListener('pointerenter', enter);
    anchor.removeEventListener('pointerleave', leave);
    anchor.removeEventListener('focus', focus);
    anchor.removeEventListener('blur', blur);
    anchor.removeEventListener('keydown', keydown);
  };
}

export function renderGridOverlayText(
  element: HTMLElement,
  text: string,
): void {
  if (typeof text !== 'string')
    throw new TypeError('Grid overlay text must be a string.');
  element.setAttribute('role', 'status');
  element.setAttribute('aria-live', 'polite');
  renderGridCellText(element, text);
}
