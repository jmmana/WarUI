/** Keyboard, drag and drop, and pointer connection of an editable designer. */
import type {
  WorkflowDirection,
  WorkflowShortcut,
} from '@warlockcode/warui-core/workflow-designer/types';
import { getArrangeCommand } from './arrange-keys.js';
import type { EditingController } from './editing-controller.js';
import { createDragHandlers } from './drag-move.js';
import { handleBendPress } from './edge-drag.js';
import { renderDrawnHandles } from './edge-handles.js';
import { handleBendKey, handleBendRemove } from './edge-keys.js';
import { handleResizePress } from './resize-drag.js';
import { handleResizeKey } from './resize-keys.js';
import { hasLabelTrigger } from './label-triggers.js';
import { getSelected } from './selection-state.js';
import { isTypingTarget } from './typing-target.js';
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export const STEP_DRAG_TYPE = 'application/x-war-workflow-step';

type Commands = (editing: EditingController, host: WarWorkflowDesigner) => void;

const SHORTCUTS: Readonly<Record<string, Commands>> = {
  'mod+z': (editing) => editing.undo(),
  'mod+y': (editing) => editing.redo(),
  'mod+shift+z': (editing) => editing.redo(),
  'mod+c': (editing) => editing.copy(),
  'mod+v': (editing) => editing.paste(),
  'mod+x': (editing) => void editing.cut(),
  delete: (editing) => void editing.removeSelection(),
  backspace: (editing) => void editing.removeSelection(),
  c: (_, host) => (host.ui.connectingFrom = host.selectedIds.at(-1) ?? null),
  a: (_, host) =>
    host.shadowRoot?.querySelector<HTMLInputElement>('.palette input')?.focus(),
};

const NAMED: Readonly<Record<WorkflowShortcut, Commands>> = {
  undo: SHORTCUTS['mod+z']!,
  redo: SHORTCUTS['mod+y']!,
  copy: SHORTCUTS['mod+c']!,
  paste: SHORTCUTS['mod+v']!,
  cut: SHORTCUTS['mod+x']!,
  delete: SHORTCUTS['delete']!,
};

/** The command of a key: the application's keys replace the ones of its command. */
function getCommand(
  host: WarWorkflowDesigner,
  key: string,
): Commands | undefined {
  const own = Object.entries(host.options.keyboardShortcuts ?? {}) as [
    WorkflowShortcut,
    string | readonly string[],
  ][];
  const found = own.find(([, keys]) => [keys].flat().includes(key));
  if (found) return NAMED[found[0]];
  const run = SHORTCUTS[key];
  return own.some(([name]) => NAMED[name] === run) ? undefined : run;
}

/** The id of the step an event happened on, on the canvas or the outline. */
function getPlace(event: Event): { after?: string; connection?: string } {
  for (const node of event.composedPath()) {
    const data = (node as HTMLElement).dataset;
    if (data?.place) return { after: data.place };
    if (data?.edge) return { connection: data.edge };
  }
  return {};
}

/** F2 or Enter, as configured, edits the label of the selected step. */
function openLabelEditByKey(
  host: WarWorkflowDesigner,
  key: string,
  event: KeyboardEvent,
): boolean {
  const [id] = host.selectedIds;
  if (!id || (key !== 'f2' && key !== 'enter')) return false;
  if (!hasLabelTrigger(host, key)) return false;
  // Enter on a button other than a step presses that button.
  const target = event.composedPath()[0] as HTMLElement;
  if (target.tagName === 'BUTTON' && !target.matches('.outline-step'))
    return false;
  event.preventDefault();
  event.stopPropagation();
  void host.startLabelEdit(id);
  return true;
}

const getMod = (event: KeyboardEvent) => event.ctrlKey || event.metaKey;

/** Alt and an arrow nudge the selected steps; with Shift, further. */
const ARROWS: Readonly<Record<string, WorkflowDirection>> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'up',
  ArrowDown: 'down',
};

/** Designers that have nudged in this frame: a held key moves once a frame. */
const busy = new WeakSet<WarWorkflowDesigner>();

function handleNudge(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): void {
  if (event.repeat && busy.has(host)) return;
  busy.add(host);
  host.ownerDocument.defaultView?.requestAnimationFrame(() =>
    busy.delete(host),
  );
  editing.nudge(ARROWS[event.key]!, event.shiftKey);
}

/** The lock, stacking, align and distribute keys; true when one was used. */
function handleArrangeKey(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): boolean {
  if (!host.selectedIds.length || editing.transactions.isOpen) return false;
  const run = getArrangeCommand(host, editing, event);
  if (!run) return false;
  event.preventDefault();
  event.stopPropagation();
  run();
  return true;
}

function handleKey(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): void {
  if (
    host.isLocked ||
    event.defaultPrevented ||
    event.isComposing ||
    isTypingTarget(event)
  )
    return;
  // Undo or Escape while dragging only drops the drag.
  if (handleBendKey(host, editing, event)) return;
  if (handleResizeKey(host, editing, event)) return;
  if (handleArrangeKey(host, editing, event)) return;
  if (event.altKey && ARROWS[event.key] && getSelected(host).length) {
    handleNudge(host, editing, event);
  } else if (event.key === 'Escape' && host.ui.connectingFrom !== null) {
    host.ui.connectingFrom = null;
  } else {
    const mod = getMod(event) ? 'mod+' : '';
    const key = `${mod}${mod && event.shiftKey ? 'shift+' : ''}${event.key.toLowerCase()}`;
    if (openLabelEditByKey(host, key, event)) return;
    const run = event.altKey ? undefined : getCommand(host, key);
    if (!run || editing.transactions.isOpen) return;
    run(editing, host);
  }
  event.preventDefault();
  event.stopPropagation();
}

function handleDrop(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: DragEvent,
): void {
  const type = event.dataTransfer?.getData(STEP_DRAG_TYPE);
  if (!type || host.isLocked) return;
  event.preventDefault();
  const id = editing.add(type, getPlace(event));
  if (id) host.choose([id]);
}

/** Ends a connection drawn by dragging from an output handle to another step. */
function handleRelease(host: WarWorkflowDesigner, event: Event): void {
  const to = getPlace(event).after;
  if (host.ui.connectingFrom !== null && to && to !== host.ui.connectingFrom)
    host.pick(to);
}

/** Listens inside the shadow root, before the canvas sees the keys. */
export function createDesignerListeners(
  host: WarWorkflowDesigner,
  editing: EditingController,
): () => void {
  const root = host.shadowRoot!;
  const drag = createDragHandlers(host, editing);
  const listeners: [string, (event: never) => void, boolean][] = [
    [
      'keydown',
      (event: KeyboardEvent) => handleKey(host, editing, event),
      true,
    ],
    [
      'dragover',
      (event: DragEvent) =>
        event.dataTransfer?.types.includes(STEP_DRAG_TYPE) &&
        event.preventDefault(),
      false,
    ],
    [
      'pointerdown',
      (event: PointerEvent) =>
        handleBendPress(host, editing, event) ||
        handleResizePress(host, editing, event) ||
        drag.press(event),
      false,
    ],
    [
      'dblclick',
      (event: MouseEvent) => handleBendRemove(host, editing, event),
      false,
    ],
    ['drop', (event: DragEvent) => handleDrop(host, editing, event), false],
    ['pointerup', (event: PointerEvent) => handleRelease(host, event), false],
  ];
  // Panning and zooming move the handles with the canvas.
  listeners.push([
    'war-viewport-change',
    () => void renderDrawnHandles(host),
    true,
  ]);
  for (const [name, listener, capture] of listeners)
    root.addEventListener(name, listener as EventListener, capture);
  return () => {
    for (const [name, listener, capture] of listeners)
      root.removeEventListener(name, listener as EventListener, capture);
  };
}
