/** Keyboard, drag and drop, and pointer connection of an editable designer. */
import type { WorkflowShortcut } from '@warlockcode/warui-core/workflow-designer/types';
import type { EditingController } from './editing-controller.js';
import { hasLabelTrigger } from './label-triggers.js';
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

/** True when the keys belong to a field, not to the flow. */
function isTyping(event: Event): boolean {
  const target = event.composedPath()[0] as HTMLElement;
  return (
    target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName)
  );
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

function handleKey(
  host: WarWorkflowDesigner,
  editing: EditingController,
  event: KeyboardEvent,
): void {
  if (
    host.isLocked ||
    event.defaultPrevented ||
    event.isComposing ||
    isTyping(event)
  )
    return;
  if (event.key === 'Escape' && host.ui.connectingFrom !== null) {
    host.ui.connectingFrom = null;
  } else {
    const mod = event.ctrlKey || event.metaKey ? 'mod+' : '';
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
  if (id) host.select([id]);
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
    ['drop', (event: DragEvent) => handleDrop(host, editing, event), false],
    ['pointerup', (event: PointerEvent) => handleRelease(host, event), false],
  ];
  for (const [name, listener, capture] of listeners)
    root.addEventListener(name, listener as EventListener, capture);
  return () => {
    for (const [name, listener, capture] of listeners)
      root.removeEventListener(name, listener as EventListener, capture);
  };
}
