export type ToastSeverity = 'info' | 'success' | 'warning' | 'error';
export type ToastPosition =
  'top-start' | 'top-end' | 'bottom-start' | 'bottom-end';

export interface ToastAction {
  readonly id: string;
  readonly label: string;
  readonly run?: () => void;
  /** Keeps the toast open after the action. */
  readonly keepOpen?: boolean;
}

export interface ToastRequest {
  readonly title?: string;
  readonly message: string;
  readonly severity?: ToastSeverity;
  readonly position?: ToastPosition;
  /** Milliseconds. 0 keeps it until dismissed. Default 5000. */
  readonly timeout?: number;
  readonly actions?: readonly ToastAction[];
}

export interface Toast extends Required<
  Pick<ToastRequest, 'message' | 'severity' | 'position' | 'timeout'>
> {
  readonly id: number;
  readonly title: string;
  readonly actions: readonly ToastAction[];
  readonly remaining: number;
}

export interface GridToasts {
  toast(request: ToastRequest): number;
  dismissToast(id: number): boolean;
  /** Visible toasts in creation order. */
  readonly visible: () => readonly Toast[];
  readonly waiting: () => number;
  /** Advances the clock. Hovered or focused toasts do not age. */
  tick(ms: number): void;
  setHold(id: number, held: boolean): void;
  runAction(id: number, actionId: string): void;
  onShown?: (toast: Toast) => void;
}

export interface ToastOptions {
  readonly maxVisible?: number;
  readonly onShown?: (toast: Toast) => void;
  readonly onDismissed?: (
    id: number,
    reason: 'timeout' | 'user' | 'action',
  ) => void;
}

export function createGridToasts(options: ToastOptions = {}): GridToasts {
  const max = Math.max(1, options.maxVisible ?? 3);
  let seq = 0;
  let shown: Toast[] = [];
  const queue: Toast[] = [];
  const held = new Set<number>();
  const fill = () => {
    while (shown.length < max && queue.length) {
      const next = queue.shift()!;
      shown.push(next);
      options.onShown?.(next);
    }
  };
  const remove = (id: number, reason: 'timeout' | 'user' | 'action') => {
    const before = shown.length + queue.length;
    shown = shown.filter((t) => t.id !== id);
    const qi = queue.findIndex((t) => t.id === id);
    if (qi >= 0) queue.splice(qi, 1);
    held.delete(id);
    if (shown.length + queue.length === before) return false;
    options.onDismissed?.(id, reason);
    fill();
    return true;
  };
  return {
    toast(request) {
      const t: Toast = {
        id: ++seq,
        title: request.title ?? '',
        message: request.message,
        severity: request.severity ?? 'info',
        position: request.position ?? 'bottom-end',
        timeout: request.timeout ?? 5000,
        actions: request.actions ?? [],
        remaining: request.timeout ?? 5000,
      };
      queue.push(t);
      fill();
      return t.id;
    },
    dismissToast: (id) => remove(id, 'user'),
    visible: () => shown,
    waiting: () => queue.length,
    setHold(id, hold) {
      if (hold) held.add(id);
      else held.delete(id);
    },
    tick(ms) {
      shown = shown.map((t) =>
        t.timeout === 0 || held.has(t.id)
          ? t
          : { ...t, remaining: t.remaining - ms },
      );
      for (const t of shown.filter((x) => x.timeout > 0 && x.remaining <= 0))
        remove(t.id, 'timeout');
    },
    runAction(id, actionId) {
      const t = shown.find((x) => x.id === id);
      const a = t?.actions.find((x) => x.id === actionId);
      if (!t || !a) return;
      a.run?.();
      if (!a.keepOpen) remove(id, 'action');
    },
  };
}
