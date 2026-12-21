import { DAY, parseDate, type WarTimelineAction, type WarTimelineItem } from './timeline-core.js';
import type { WarTimelineCommand } from './timeline-types.js';
import type { TimelineHost } from './timeline-host.js';

/** Executes extent for WarTimeline. */
export function extent(host: TimelineHost, items: readonly WarTimelineItem[]): [number, number] {
  if (!items.length) return [host.time - 15 * DAY, host.time + 15 * DAY];
  const extra = items.flatMap((i) =>
    i.source.baseline
      ? [
          parseDate(i.source.baseline.start),
          parseDate(i.source.baseline.end ?? i.source.baseline.start),
        ]
      : [],
  );
  const times = items
    .flatMap((i) => [i.start, i.end ?? i.start])
    .concat(extra);
  const from = Math.min(...times);
  const to = Math.max(...times);
  return to - from < DAY ? [from - DAY, to + DAY] : [from, to];
}

/** Computes pxPerDay for WarTimeline. */
export function pxPerDay(host: TimelineHost): number {
  return host.dayWidth * host.zoom;
}

/** Computes scaled for WarTimeline. */
export function scaled(host: TimelineHost): boolean {
  return host.spacing === 'proportional';
}

/** Executes snapMs for WarTimeline. */
export function snapMs(host: TimelineHost, delta: number): number {
  const unit =
    host.snap === 'week' ? 7 * DAY : host.snap === 'hour' ? DAY / 24 : DAY;
  return Math.round(delta / unit) * unit;
}

/** Command bound to a key: from `keymap`, else the default bindings. */
function getKeyCommand(
  host: TimelineHost,
  key: string,
): WarTimelineCommand | undefined {
  return (
    host.keymap?.[key] ??
    (
      {
        ArrowDown: 'next',
        ArrowUp: 'previous',
        ArrowRight: host.direction === 'rtl' ? 'previous' : 'next',
        ArrowLeft: host.direction === 'rtl' ? 'next' : 'previous',
        Home: 'first',
        End: 'last',
        Enter: 'select',
        ' ': 'select',
        Delete: 'delete',
        F2: 'edit',
        Escape: 'close',
        ContextMenu: 'menu',
        '+': 'zoom-in',
        '-': 'zoom-out',
      } as Record<string, WarTimelineCommand>
    )[key]
  );
}

/** Moves (or resizes with shift) the event by one snap step, for Alt plus an arrow. */
function handleEventNudge(
  host: TimelineHost,
  id: string,
  command: WarTimelineCommand,
  event: KeyboardEvent,
): void {
  const sign = command === 'next' ? 1 : command === 'previous' ? -1 : 0;
  if (!sign) return;
  const delta =
    sign *
    host.snapMs(
      host.snap === 'week' ? 7 * DAY : host.snap === 'hour' ? DAY / 24 : DAY,
    );
  if (event.shiftKey) host.resize(id, delta);
  else host.move(id, delta);
  void host.updateComplete.then(() => host.eventNode(id)?.focus());
}

/** Runs a command on the focused event or moves the focus between events. */
function handleKeyCommand(
  host: TimelineHost,
  id: string,
  command: WarTimelineCommand,
  event: KeyboardEvent,
): void {
  const nodes = [...host.renderRoot.querySelectorAll<HTMLElement>('[data-id]')];
  const at = nodes.indexOf(event.target as HTMLElement);
  const go = (index: number) => {
    const node = nodes[Math.min(nodes.length - 1, Math.max(0, index))]!;
    host.active = node.dataset['id']!;
    node.focus();
  };
  if (command === 'next') go(at + 1);
  else if (command === 'previous') go(at - 1);
  else if (command === 'first') go(0);
  else if (command === 'last') go(nodes.length - 1);
  else if (command === 'select') {
    host.select(id, { toggle: event.shiftKey });
    host.open(id);
  } else if (command === 'delete' && host.deletable) host.removeEvent(id);
  else if (command === 'edit' && host.editable) host.editing = id;
  else if (command === 'close') {
    host.opened = '';
    host.menu = '';
    host.drag = undefined;
  } else if (command === 'menu' && host.contextMenu) host.menu = id;
  else if (command === 'zoom-in') host.zoomTo(host.zoom * 1.5);
  else if (command === 'zoom-out') host.zoomTo(host.zoom / 1.5);
}

/** Handles the keydown event for WarTimeline. */
export function handleKey(host: TimelineHost, event: KeyboardEvent) {
  const id = (event.target as HTMLElement).dataset?.['id'];
  if (event.ctrlKey || event.metaKey) {
    if (event.key === 'z') {
      event.preventDefault();
      if (event.shiftKey) host.redo();
      else host.undo();
    }
    return;
  }
  if (!id) return;
  const command = getKeyCommand(host, event.key);
  if (!command) return;
  event.preventDefault();
  if (event.altKey && host.draggable) handleEventNudge(host, id, command, event);
  else handleKeyCommand(host, id, command, event);
}

/** Executes open for WarTimeline. */
export function open(host: TimelineHost, id: string): void {
  if (host.detail !== 'popover' && !host.collapsible) return;
  host.opened = host.opened === id ? '' : id;
  if (host.opened) host.record('open', { id });
}

/** Executes time_ for WarTimeline. */
export function time_(host: TimelineHost, event: PointerEvent, canvas: Element): number {
  const box = canvas.getBoundingClientRect();
  const [from] = host.extent(host.visible());
  const offset =
    host.orientation === 'horizontal'
      ? host.direction === 'rtl'
        ? box.right - event.clientX
        : event.clientX - box.left
      : event.clientY - box.top;
  return from + (offset / host.pxPerDay) * DAY;
}

/** Handles onPointerDown callback for WarTimeline. */
export function onPointerDown(host: TimelineHost, event: PointerEvent) {
  if (event.button > 0) return;
  const path = event.composedPath() as HTMLElement[];
  const find = (name: string) =>
    path.find((n) => n.getAttribute?.('part')?.split(' ').includes(name));
  const node = path.find((n) => n.dataset?.['id']);
  const canvas = find('canvas');
  const id = node?.dataset['id'] ?? '';
  let mode: 'move' | 'resize' | 'create' | 'range' | 'pan' | undefined;
  if (host.scaled && node && find('handle') && host.resizable)
    mode = 'resize';
  else if (host.scaled && node && host.draggable) mode = 'move';
  else if (host.scaled && !node && canvas && host.creatable) mode = 'create';
  else if (host.scaled && !node && canvas && host.rangeSelect) mode = 'range';
  else if (!node && host.pan && event.pointerType !== 'touch') mode = 'pan';
  if (!mode) return;
  if (mode !== 'move') event.preventDefault();
  host.drag = {
    id,
    mode,
    x: event.clientX,
    y: event.clientY,
    from: canvas ? host.time_(event, canvas) : 0,
    delta: 0,
    pointer: event.pointerId,
  };
}

/** Handles onPointerMove callback for WarTimeline. */
export function onPointerMove(host: TimelineHost, event: PointerEvent) {
  const drag = host.drag;
  if (!drag || drag.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (drag.mode === 'pan') {
    const box = host.scroller!;
    box.scrollLeft -= dx;
    box.scrollTop -= dy;
    drag.x = event.clientX;
    drag.y = event.clientY;
    return;
  }
  const along =
    host.orientation === 'horizontal'
      ? dx * (host.direction === 'rtl' ? -1 : 1)
      : dy;
  drag.delta = (along / host.pxPerDay) * DAY;
  if (Math.abs(along) > 4) {
    try {
      host.scroller?.setPointerCapture?.(event.pointerId);
    } catch {
      // The pointer is already gone.
    }
    host.preview = {
      id: drag.id,
      mode: drag.mode,
      from: drag.from,
      delta: drag.delta,
    };
  }
}

/** Handles onPointerUp callback for WarTimeline. */
export function onPointerUp(host: TimelineHost) {
  const drag = host.drag;
  const moved = host.preview;
  host.drag = undefined;
  host.preview = undefined;
  if (!drag || !moved) return;
  const delta = host.snapMs(drag.delta);
  if (drag.mode === 'move' && delta) host.move(drag.id, delta);
  else if (drag.mode === 'resize' && delta) host.resize(drag.id, delta);
  else if (drag.mode === 'create' || drag.mode === 'range') {
    const a = drag.from;
    const b = a + drag.delta;
    const start = new Date(host.snapMs(Math.min(a, b))).toISOString();
    const end = new Date(host.snapMs(Math.max(a, b))).toISOString();
    if (drag.mode === 'create')
      host.addEvent({ title: host.text.newEvent, start, end });
    else {
      host.range = { start, end };
      host.record('range-select', host.range);
    }
  }
}

/** Handles onScroll callback for WarTimeline. */
export function onScroll(host: TimelineHost) {
  const box = host.scroller!;
  if (host.windowing && !host.scaled) host.offset = box.scrollTop;
  if (host.overview) host.requestUpdate();
  if (!host.loadWindow) return;
  const horizontal = host.orientation === 'horizontal';
  const remaining = horizontal
    ? box.scrollWidth - box.clientWidth - Math.abs(box.scrollLeft)
    : box.scrollHeight - box.clientHeight - box.scrollTop;
  if (remaining < 80) void host.loadMore();
}

/** Executes contextActions for WarTimeline. */
export function contextActions(host: TimelineHost): WarTimelineAction[] {
  return [
    ...(host.editable ? [{ id: 'edit', label: host.text.edit }] : []),
    ...(host.deletable ? [{ id: 'remove', label: host.text.remove }] : []),
    ...(host.menuActions ?? []),
  ];
}

export { handleKey as onKey };
