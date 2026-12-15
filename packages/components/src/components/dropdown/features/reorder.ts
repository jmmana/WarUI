/* eslint-disable @typescript-eslint/no-explicit-any, @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call */
/** Drag and Alt+Arrow reordering of items (`reorderable`). */
type Host = Record<string, any>;
type Item = { id: string };

/** Moves `from` to the place of `to` and tells the page. */
export function move(host: Host, from: string, to: string): void {
  const list = [...host.source] as Item[];
  const a = list.findIndex((i) => i.id === from);
  const b = list.findIndex((i) => i.id === to);
  if (a < 0 || b < 0 || a === b) return;
  list.splice(b, 0, ...list.splice(a, 1));
  host.items = list;
  host.loaded_ = undefined;
  host.fire('reorder', { ids: list.map((i) => i.id) });
}

export function dragStart(event: DragEvent, item: Item): void {
  event.dataTransfer?.setData('text/plain', item.id);
}

export function drop(host: Host, event: DragEvent, item: Item): void {
  event.preventDefault();
  move(host, event.dataTransfer?.getData('text/plain') ?? '', item.id);
}

export function key(host: Host, event: KeyboardEvent, item: Item): void {
  if (!host.reorderable || !event.altKey) return;
  const list = host.source as Item[];
  const at = list.findIndex((i) => i.id === item.id);
  const to =
    list[at + (event.key === 'ArrowUp' ? -1 : event.key === 'ArrowDown' ? 1 : 0)];
  if (to && to.id !== item.id) {
    event.preventDefault();
    event.stopPropagation();
    move(host, item.id, to.id);
    host.activate_(item.id);
  }
}
