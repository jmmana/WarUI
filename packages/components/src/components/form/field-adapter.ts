/** Connects a widget with a get, set and on-change API to a path of a war-form. */
import { isSameValue } from './form-identity.js';
import { handleFormCall } from './form-internal.js';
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
  Object.is(first, second) || isSameValue(first, second);

/** The widget and its path, and what passed between them last. */
interface Link extends FieldAdapterOptions {
  mode: 'controlled' | 'uncontrolled';
  stops: (() => void)[];
  shown: unknown;
  isWriting: boolean;
  isDone: boolean;
  isDirty: boolean;
}

/** Widget to form; what the form just wrote is not sent back. */
function syncFromWidget(link: Link): void {
  if (link.isWriting || link.isDone) return;
  link.isDirty = false;
  const value = link.adapter.read();
  if (isSame(value, link.shown)) return;
  link.shown = value;
  void link.form.setValue(link.path, value);
}

/** Form to widget; a value the widget already shows is not written. */
function syncToWidget(link: Link, value: unknown): void {
  if (isSame(value, link.shown)) return;
  link.shown = value;
  link.isWriting = true;
  try {
    link.adapter.write(value);
  } finally {
    link.isWriting = false;
  }
}

/** Keeps both ways in step once the widget is there. */
function handleMounted(link: Link): void {
  if (link.isDone) return;
  const { form, path, container, adapter, mode, stops } = link;
  const take = () => syncFromWidget(link);
  stops.push(
    adapter.subscribe(
      mode === 'controlled' ? take : () => void (link.isDirty = true),
    ),
  );
  stops.push(
    form.subscribeField(path, ({ value }) => syncToWidget(link, value)),
  );
  if (mode === 'uncontrolled') {
    void handleFormCall(form, (engine) => engine.readers.add(take));
    stops.push(
      () => void handleFormCall(form, (engine) => engine.readers.delete(take)),
    );
  }
  const handleFocusOut = (event: FocusEvent): void => {
    if (container.contains(event.relatedTarget as Node | null)) return;
    if (link.isDirty) take();
    void form.setTouched(path);
  };
  container.addEventListener('focusout', handleFocusOut);
  stops.push(() => container.removeEventListener('focusout', handleFocusOut));
  // Writes made while the widget was getting ready.
  syncToWidget(link, form.getValue(path));
}

/** Builds the widget when the form code is here, then binds it. */
async function loadWidget(link: Link, defaultValue: unknown): Promise<void> {
  const { form, path, container, adapter } = link;
  if (link.isDone) return;
  link.shown = form.getValue(path) ?? defaultValue;
  try {
    await adapter.mount(container, link.shown);
  } catch (error) {
    console.error(error);
    return;
  }
  const focus = adapter.focus?.bind(adapter);
  const target = focus ? Object.assign(container, { focus }) : container;
  void handleFormCall(form, (engine) =>
    engine.calls.setFieldElement(path, target),
  );
  handleMounted(link);
}

/** Mounts the widget and keeps it and the path the same. */
export function createFieldAdapter({
  defaultValue,
  mode = 'controlled',
  ...options
}: FieldAdapterOptions): { destroy: () => void } {
  const { form, path, container, adapter } = options;
  form.register(path, {
    mode,
    ...(defaultValue !== undefined && { defaultValue }),
  });
  void handleFormCall(form, (engine) => engine.adapted.add(path));
  const link: Link = {
    ...options,
    mode,
    stops: [],
    shown: undefined,
    isWriting: false,
    isDone: false,
    isDirty: false,
  };
  const destroy = (): void => {
    if (link.isDone) return;
    link.isDone = true;
    for (const stop of link.stops) stop();
    observer.disconnect();
    void handleFormCall(form, (engine) => {
      engine.calls.setFieldElement(path);
      engine.adapted.delete(path);
    });
    adapter.destroy();
  };
  // Taking the container off the page ends the widget.
  const observer = new MutationObserver(() => {
    if (!container.isConnected) destroy();
  });
  observer.observe(form, { childList: true, subtree: true });
  void form.getState().then(
    () => loadWidget(link, defaultValue),
    () => undefined,
  );
  return { destroy };
}
