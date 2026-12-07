/** Small DOM helpers for examples that decorate the cells and rows of the demo grid. */

/** The gridcell that holds a renderCell host, with its position. */
export function cellOf(host: Element) {
  const el = host.closest<HTMLElement>('[data-col]') as HTMLElement;
  return {
    el,
    rowIndex: Number(el.closest<HTMLElement>('[data-row]')?.dataset.row),
    columnIndex: Number(el.dataset.col),
  };
}

/** The cell position under an event target, or undefined outside the body. */
export function positionOf(target: EventTarget | Element | null) {
  const el =
    target instanceof Element
      ? target.closest<HTMLElement>('[data-row] [data-col]')
      : null;
  return el ? cellOf(el) : undefined;
}

/** Paints a cell that belongs to a range, using tokens only. */
export function markRange(
  el: HTMLElement,
  selected: boolean,
  outline: 'none' | 'active' | 'preview' = 'none',
) {
  el.setAttribute('aria-selected', String(selected));
  el.style.background = selected
    ? 'var(--war-grid-range-bg, color-mix(in srgb, var(--wgd-accent) 24%, transparent))'
    : '';
  el.style.boxShadow =
    outline === 'active' ? 'inset 0 0 0 2px var(--wgd-accent)' : '';
  el.style.outline =
    outline === 'preview' ? '2px dashed var(--wgd-accent)' : '';
  el.style.outlineOffset = outline === 'preview' ? '-2px' : '';
}

/** Sets or clears the treegrid attributes of the row that holds `host`. */
export function markTreeRow(
  host: Element,
  attributes: Readonly<Record<string, string | number | boolean | undefined>>,
) {
  const row = host.closest('[role=row]');
  for (const [name, value] of Object.entries(attributes))
    if (value === undefined) row?.removeAttribute(name);
    else row?.setAttribute(name, String(value));
}

/** An expand/collapse button that keeps its clicks and keys away from the grid. */
export function treeToggle(
  doc: Document,
  label: string,
  expanded: boolean,
  run: () => void,
  onKey?: (event: KeyboardEvent) => void,
) {
  const button = doc.createElement('button');
  button.type = 'button';
  button.className = 'wgd-btn';
  button.textContent = expanded ? '▾' : '▸';
  button.setAttribute('aria-label', label);
  button.addEventListener('click', (event) => {
    event.stopPropagation();
    run();
  });
  button.addEventListener('keydown', (event) => {
    event.stopPropagation();
    onKey?.(event);
  });
  return button;
}
