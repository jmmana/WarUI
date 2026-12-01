/** Small DOM helpers shared by the WarCalendar live examples. */

export function action(
  doc: Document,
  label: string,
  run: () => void,
): HTMLButtonElement {
  const button = doc.createElement('button');
  button.type = 'button';
  button.textContent = label;
  button.addEventListener('click', run);
  return button;
}

export function toggle(
  doc: Document,
  label: string,
  checked: boolean,
  change: (checked: boolean) => void,
): HTMLLabelElement {
  const input = doc.createElement('input');
  input.type = 'checkbox';
  input.checked = checked;
  input.addEventListener('change', () => change(input.checked));
  const wrapper = doc.createElement('label');
  wrapper.append(input, ` ${label}`);
  return wrapper;
}

export function eventLog(
  doc: Document,
  options: { limit?: number; live?: boolean } = {},
): {
  element: HTMLOListElement;
  write(message: string): void;
  clear(): void;
} {
  const limit = options.limit ?? 20;
  const element = doc.createElement('ol');
  element.setAttribute('aria-label', 'Event log');
  if (options.live) element.setAttribute('aria-live', 'polite');
  return {
    element,
    write(message) {
      const item = doc.createElement('li');
      item.textContent = message;
      element.append(item);
      while (element.children.length > limit) element.firstElementChild?.remove();
    },
    clear() {
      element.replaceChildren();
    },
  };
}

type PatchableTarget = {
  addEventListener: EventTarget['addEventListener'];
  removeEventListener: EventTarget['removeEventListener'];
};

type ObserverConstructor = new (...args: unknown[]) => { disconnect(): void };

/**
 * Counts window/document listeners and observers created between `install()`
 * and `uninstall()`. Only intended for the stress-panel example; it patches the
 * globals temporarily and restores them on `uninstall()`.
 */
export function createResourceProbe(win: Window & typeof globalThis): {
  install(): void;
  uninstall(): void;
  counts(): { listeners: number; observers: number };
} {
  const listeners: {
    target: EventTarget;
    type: string;
    listener: unknown;
    capture: boolean;
  }[] = [];
  const observers = new Set<object>();
  const restore: (() => void)[] = [];
  const captureOf = (
    options?: boolean | AddEventListenerOptions | EventListenerOptions,
  ) => (typeof options === 'boolean' ? options : Boolean(options?.capture));
  const find = (
    target: EventTarget,
    type: string,
    listener: unknown,
    capture: boolean,
  ) =>
    listeners.findIndex(
      (entry) =>
        entry.target === target &&
        entry.type === type &&
        entry.listener === listener &&
        entry.capture === capture,
    );

  const patch = (target: EventTarget) => {
    const patchable = target as unknown as PatchableTarget;
    const add = target.addEventListener;
    const remove = target.removeEventListener;
    patchable.addEventListener = (type, listener, options) => {
      const capture = captureOf(options);
      if (listener && find(target, type, listener, capture) < 0) {
        listeners.push({ target, type, listener, capture });
      }
      add.call(target, type, listener, options);
    };
    patchable.removeEventListener = (type, listener, options) => {
      const index = find(target, type, listener, captureOf(options));
      if (index >= 0) listeners.splice(index, 1);
      remove.call(target, type, listener, options);
    };
    restore.push(() => {
      delete (patchable as Partial<PatchableTarget>).addEventListener;
      delete (patchable as Partial<PatchableTarget>).removeEventListener;
    });
  };

  return {
    install() {
      patch(win);
      patch(win.document);
      const globals = win as unknown as Record<string, unknown>;
      for (const name of [
        'ResizeObserver',
        'IntersectionObserver',
        'MutationObserver',
      ]) {
        const Original = globals[name] as ObserverConstructor | undefined;
        if (!Original) continue;
        class Counted extends Original {
          constructor(...args: unknown[]) {
            super(...args);
            observers.add(this);
          }
          override disconnect(): void {
            observers.delete(this);
            super.disconnect();
          }
        }
        globals[name] = Counted;
        restore.push(() => {
          globals[name] = Original;
        });
      }
    },
    uninstall() {
      for (const undo of restore.splice(0).reverse()) undo();
    },
    counts() {
      return { listeners: listeners.length, observers: observers.size };
    },
  };
}