/** Framework-neutral bindings: a Svelte action, Solid-style signals and lazy hydration. They never import a framework. */

/** The part of the field these bindings read. */
/** A primitive as text; objects give an empty string rather than `[object Object]`. */
function asText(value: unknown): string {
  return typeof value === 'string' ||
    typeof value === 'number' ||
    typeof value === 'boolean'
    ? String(value)
    : '';
}

export interface AutoCompleteBindable extends EventTarget {
  value: string;
  options?: unknown;
}

/** Props and callbacks for `autoCompleteSvelteAction`. */
export interface AutoCompleteActionParams {
  props?: Record<string, unknown>;
  /** Called with the new `value`: assign it to the bound variable (`bind:value`). */
  onvalue?: (value: string) => void;
  /** Called with the typed query. */
  onquery?: (query: string) => void;
}

/** A Svelte action (`use:action`) that applies props, forwards `war-change` and `war-input`, and cleans up. */
export function autoCompleteSvelteAction(
  node: AutoCompleteBindable,
  params: AutoCompleteActionParams = {},
): { update(next: AutoCompleteActionParams): void; destroy(): void } {
  let current = params;
  const apply = (): void => {
    Object.assign(node, current.props ?? {});
  };
  const onChange = (event: Event): void => {
    const detail = (event as CustomEvent<{ value?: unknown }>).detail;
    current.onvalue?.(asText(detail?.value ?? node.value));
  };
  const onInput = (event: Event): void => {
    const detail = (event as CustomEvent<{ text?: string }>).detail;
    current.onquery?.(detail?.text ?? '');
  };
  apply();
  node.addEventListener('war-change', onChange);
  node.addEventListener('war-input', onInput);
  return {
    update(next) {
      current = next;
      apply();
    },
    destroy() {
      node.removeEventListener('war-change', onChange);
      node.removeEventListener('war-input', onInput);
    },
  };
}

type SignalFactory = <T>(
  initial: T,
) => [() => T, (next: T | ((prev: T) => T)) => unknown];

/** Accessors for the field state, one signal each, so only readers of the changed key update. */
export interface AutoCompleteSignals {
  value: () => string;
  query: () => string;
  /** Index of the highlighted option, `-1` for none. */
  activeIndex: () => number;
  open: () => boolean;
  dispose(): void;
}

/** Maps the field onto signals made by `createSignal` (Solid, Preact signals wrappers or any `[get, set]` factory). */
export function autoCompleteSignals(
  node: AutoCompleteBindable,
  createSignal: SignalFactory,
): AutoCompleteSignals {
  const [value, setValue] = createSignal(node.value ?? '');
  const [query, setQuery] = createSignal('');
  const [activeIndex, setActive] = createSignal(-1);
  const [open, setOpen] = createSignal(false);
  const listeners: [string, (event: Event) => void][] = [
    [
      'war-change',
      (e) =>
        setValue(
          asText((e as CustomEvent<{ value?: unknown }>).detail?.value ?? ''),
        ),
    ],
    [
      'war-input',
      (e) => setQuery((e as CustomEvent<{ text?: string }>).detail?.text ?? ''),
    ],
    [
      'war-highlight-change',
      (e) =>
        setActive((e as CustomEvent<{ index?: number }>).detail?.index ?? -1),
    ],
    ['war-open', () => setOpen(true)],
    ['war-close', () => setOpen(false)],
  ];
  for (const [name, fn] of listeners) node.addEventListener(name, fn);
  return {
    value,
    query,
    activeIndex,
    open,
    dispose() {
      for (const [name, fn] of listeners) node.removeEventListener(name, fn);
    },
  };
}

/** When to load and hydrate: on first `focus`, when `visible`, or when the browser is `idle`. */
export type AutoCompleteHydrateTrigger = 'focus' | 'visible' | 'idle';

/** Runs `load` once, on the trigger, so a statically rendered field costs no script until it is used. Returns a cancel function. */
export function autoCompleteHydrateOn(
  host: Element,
  load: () => Promise<unknown>,
  trigger: AutoCompleteHydrateTrigger = 'focus',
): { ready: Promise<void>; cancel(): void } {
  let done = false;
  let cleanup = (): void => undefined;
  const ready = new Promise<void>((resolve) => {
    const fire = (): void => {
      if (done) return;
      done = true;
      cleanup();
      void load().then(() => resolve());
    };
    if (trigger === 'focus') {
      host.addEventListener('focusin', fire, { once: true });
      host.addEventListener('pointerenter', fire, { once: true });
      cleanup = () => {
        host.removeEventListener('focusin', fire);
        host.removeEventListener('pointerenter', fire);
      };
    } else if (
      trigger === 'visible' &&
      typeof IntersectionObserver !== 'undefined'
    ) {
      const observer = new IntersectionObserver((entries) => {
        if (entries.some((entry) => entry.isIntersecting)) fire();
      });
      observer.observe(host);
      cleanup = () => observer.disconnect();
    } else {
      const idle = (
        globalThis as { requestIdleCallback?: (cb: () => void) => number }
      ).requestIdleCallback;
      const handle = idle ? idle(fire) : setTimeout(fire, 0);
      cleanup = () => {
        if (!idle) clearTimeout(handle);
      };
    }
  });
  return {
    ready,
    cancel() {
      done = true;
      cleanup();
    },
  };
}
