/** The one pointer gesture of a designer in progress, and dropping it. */
import type { WarWorkflowDesigner } from './war-workflow-designer.js';

export interface Gesture {
  readonly kind: 'move' | 'resize' | 'waypoint' | 'reconnect';
  readonly ids: readonly string[];
  /** Removes what the gesture drew and stops following the pointer. */
  close(): void;
}

interface Active {
  readonly gesture: Gesture;
  /** The flow the gesture started on. */
  readonly value: unknown;
  readonly forget: () => void;
}

const active = new WeakMap<WarWorkflowDesigner, Active>();

/** Drops the gesture in progress with no edit; false when there is none. */
export function handleCancel(
  host: WarWorkflowDesigner,
  reason: 'escape' | 'api' | 'external',
): boolean {
  const found = active.get(host);
  if (!found) return false;
  const { kind, ids } = found.gesture;
  handleGestureEnd(host);
  found.gesture.close();
  host.notify('manipulation-cancel', { kind, ids, reason });
  return true;
}

/** Forgets the gesture that just ended. */
export function handleGestureEnd(host: WarWorkflowDesigner): void {
  active.get(host)?.forget();
  active.delete(host);
}

/** Remembers a gesture, and takes Escape and undo until it ends. */
export function setGesture(host: WarWorkflowDesigner, gesture: Gesture): void {
  handleGestureEnd(host);
  const view = host.ownerDocument.defaultView!;
  const press = (event: KeyboardEvent) => {
    const isUndo = (event.ctrlKey || event.metaKey) && event.key === 'z';
    if (event.key !== 'Escape' && !isUndo) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    handleCancel(host, 'escape');
  };
  view.addEventListener('keydown', press, true);
  const forget = () => view.removeEventListener('keydown', press, true);
  active.set(host, { gesture, value: host.value, forget });
}

/** True when the application replaced the flow under the gesture. */
export function isGestureStale(host: WarWorkflowDesigner): boolean {
  const found = active.get(host);
  return Boolean(found && found.value !== host.value);
}
