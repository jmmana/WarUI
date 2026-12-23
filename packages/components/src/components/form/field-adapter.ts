/** Connects a widget with a get, set and on-change API to a path of a war-form. */
import type { WarForm } from './war-form.js';

export interface FieldAdapter {
  /** Builds the widget in `container`; a promise holds writes until it is ready. */
  mount: (container: HTMLElement, value: unknown) => void | Promise<void>;
  read: () => unknown;
  write: (value: unknown) => void;
  /** Calls `listener` when the user changes the widget; returns how to stop. */
  subscribe: (listener: () => void) => () => void;
  destroy: () => void;
  focus?: () => void;
}

export interface FieldAdapterOptions {
  form: WarForm;
  path: string;
  container: HTMLElement;
  adapter: FieldAdapter;
  /** The value the field starts with when the form gives none. */
  defaultValue?: unknown;
  /** `uncontrolled` reads the widget only when it is left or the values are. */
  mode?: 'controlled' | 'uncontrolled';
}

/** True when two values would look the same to a widget. */
const isSame = (first: unknown, second: unknown): boolean =>
  Object.is(first, second) || JSON.stringify(first) === JSON.stringify(second);

/** Mounts the widget and keeps it and the path the same. */
export function createFieldAdapter({
  form,
  path,
  container,
  adapter,
  defaultValue,
  mode = 'controlled',
}: FieldAdapterOptions): { destroy: () => void } {
  form.register(path, {
    mode,
    ...(defaultValue !== undefined && { defaultValue }),
  });
  void form.setAdapted(path, true);
  const stops: (() => void)[] = [];
  let shown: unknown;
  let isWriting = false;
  let isDone = false;
  let isDirty = false;

  /** Widget to form; what the form just wrote is not sent back. */
  const take = (): void => {
    if (isWriting || isDone) return;
    isDirty = false;
    const value = adapter.read();
    if (isSame(value, shown)) return;
    shown = value;
    void form.setValue(path, value);
  };
  /** Form to widget; a value the widget already shows is not written. */
  const show = (value: unknown): void => {
    if (isSame(value, shown)) return;
    shown = value;
    isWriting = true;
    try {
      adapter.write(value);
    } finally {
      isWriting = false;
    }
  };
  const handleLeave = (): void => {
    if (isDirty) take();
  };
  const listen = (): void => {
    if (isDone) return;
    stops.push(
      adapter.subscribe(
        mode === 'controlled' ? take : () => void (isDirty = true),
      ),
    );
    stops.push(form.subscribeField(path, ({ value }) => show(value)));
    if (mode === 'uncontrolled') stops.push(form.addReader(take));
    const handleFocusOut = (event: FocusEvent): void => {
      if (container.contains(event.relatedTarget as Node | null)) return;
      handleLeave();
      void form.setTouched(path);
    };
    container.addEventListener('focusout', handleFocusOut);
    stops.push(() =>
      container.removeEventListener('focusout', handleFocusOut),
    );
    // Writes made while the widget was getting ready.
    show(form.getValue(path));
  };
  const destroy = (): void => {
    if (isDone) return;
    isDone = true;
    for (const stop of stops) stop();
    observer.disconnect();
    void form.setFieldElement(path);
    void form.setAdapted(path, false);
    adapter.destroy();
  };
  // Taking the container off the page ends the widget.
  const observer = new MutationObserver(() => {
    if (!container.isConnected) destroy();
  });
  observer.observe(form, { childList: true, subtree: true });

  void form.getState().then(
    async () => {
      if (isDone) return;
      shown = form.getValue(path) ?? defaultValue;
      try {
        await adapter.mount(container, shown);
      } catch (error) {
        console.error(error);
        return;
      }
      const focus = adapter.focus?.bind(adapter);
      void form.setFieldElement(
        path,
        focus ? Object.assign(container, { focus }) : container,
      );
      listen();
    },
    () => undefined,
  );
  return { destroy };
}
