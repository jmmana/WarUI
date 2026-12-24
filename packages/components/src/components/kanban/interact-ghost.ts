/** A copy of the dragged element that follows the pointer. */
export interface Ghost {
  move(x: number, y: number): void;
  remove(): void;
}

/** Creates a ghost in the top layer, keeping the point where the element was grabbed. */
export function createGhost(
  root: ShadowRoot,
  source: HTMLElement,
  x: number,
  y: number,
  count: number,
): Ghost {
  const rect = source.getBoundingClientRect();
  const holder = source.ownerDocument.createElement('div');
  holder.className = 'war-kanban-ghost';
  holder.setAttribute('aria-hidden', 'true');
  holder.inert = true;
  holder.popover = 'manual';
  holder.style.inlineSize = `${rect.width}px`;
  const copy = source.cloneNode(true) as HTMLElement;
  copy.removeAttribute('data-card-id');
  copy.removeAttribute('data-column-id');
  copy.style.flex = 'none';
  holder.append(copy);
  if (count > 1) {
    const badge = source.ownerDocument.createElement('b');
    badge.textContent = String(count);
    holder.append(badge);
  }
  root.append(holder);
  holder.showPopover?.();
  const offsetX = x - rect.left;
  const offsetY = y - rect.top;
  const move = (toX: number, toY: number): void => {
    holder.style.transform = `translate(${toX - offsetX}px, ${toY - offsetY}px)`;
  };
  move(x, y);
  return { move, remove: () => holder.remove() };
}
