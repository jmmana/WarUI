export type DashboardDragEventName =
  | 'beforeDragStart'
  | 'dragStart'
  | 'dragMove'
  | 'dragOver'
  | 'beforeDrop'
  | 'dragEnd'
  | 'dragCancel';


export interface DashboardDragEvent {
  type: DashboardDragEventName;
  id: string;
  [key: string]: unknown;
}


/** F11: lifecycle emitter whose before-events can veto. */
export function dashboardCreateDragEvents() {
  const handlers = new Map<DashboardDragEventName, Array<(e: DashboardDragEvent) => boolean | void>>();
  return {
    on(name: DashboardDragEventName, fn: (e: DashboardDragEvent) => boolean | void) {
      handlers.set(name, [...(handlers.get(name) ?? []), fn]);
    },
    /** Returns false when a before-event was vetoed. */
    emit(name: DashboardDragEventName, payload: Omit<DashboardDragEvent, 'type'>): boolean {
      const event = { ...payload, type: name } as DashboardDragEvent;
      let allowed = true;
      for (const fn of handlers.get(name) ?? []) {
        if (fn(event) === false && name.startsWith('before')) allowed = false;
      }
      return allowed;
    },
  };
}
