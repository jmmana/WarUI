/** Fine-grained state for signal frameworks, and an action for Svelte. */
export interface ComboElement extends HTMLElement {
  options: readonly unknown[];
  value: string;
  disabled: boolean;
  inputValue: string;
  show(): void;
  hide(): void;
  updateComplete: Promise<unknown>;
}

export interface BindingHandlers {
  onValueChange?: (value: string) => void;
  onInputValueChange?: (text: string) => void;
  onOpenChange?: (open: boolean) => void;
  onActiveOptionChange?: (id: string | null) => void;
}

export interface BindingParams extends BindingHandlers {
  value?: string;
  open?: boolean;
  options?: readonly unknown[];
  disabled?: boolean;
}

const isOpen = (el: ComboElement): boolean =>
  el.shadowRoot?.querySelector('[part=listbox]')?.hasAttribute('hidden') ===
  false;

const activeId = (el: ComboElement): string | null =>
  el.shadowRoot
    ?.querySelector('input')
    ?.getAttribute('aria-activedescendant') ?? null;

/** Pushes the given params onto the element and reports a changed open state. */
function applyBindingParams(
  el: ComboElement,
  next: BindingParams,
  sync: () => void,
): void {
  if (next.options && el.options !== next.options) el.options = next.options;
  if (next.value !== undefined && el.value !== next.value)
    el.value = next.value;
  if (next.disabled !== undefined) el.disabled = next.disabled;
  if (next.open !== undefined && next.open !== isOpen(el)) {
    if (next.open) el.show();
    else el.hide();
    void el.updateComplete.then(sync);
  }
}

/**
 * Connects an element to callbacks and keeps it in step with the given params. Both the
 * Svelte action and the Solid helper below use it, so every framework reports the same events.
 */
export function applyComboBoxBinding(
  el: ComboElement,
  initial: BindingParams = {},
) {
  let params = initial;
  let open = false;
  let active: string | null = null;
  const sync = () => {
    const now = isOpen(el);
    if (now !== open) {
      open = now;
      params.onOpenChange?.(now);
    }
    const id = activeId(el);
    if (id !== active) {
      active = id;
      params.onActiveOptionChange?.(id);
    }
  };
  const onChange = (e: Event) => {
    const detail = (e as CustomEvent<{ value: unknown }>).detail.value;
    params.onValueChange?.(String(detail));
    queueMicrotask(sync);
  };
  const onInput = (e: Event) => {
    const text = (e.target as HTMLInputElement | null)?.value;
    if (text !== undefined) params.onInputValueChange?.(text);
    queueMicrotask(sync);
  };
  const onKey = () => queueMicrotask(() => void el.updateComplete.then(sync));
  const listeners: [string, EventListener][] = [
    ['war-change', onChange],
    ['input', onInput],
    ['keydown', onKey],
    ['war-filter-change', () => queueMicrotask(sync)],
    ['click', onKey],
  ];
  for (const [name, handler] of listeners) el.addEventListener(name, handler);
  const apply = (next: BindingParams) => {
    params = next;
    applyBindingParams(el, next, sync);
  };
  apply(initial);
  return {
    update: apply,
    destroy() {
      for (const [type, fn] of listeners) el.removeEventListener(type, fn);
    },
  };
}

/** Svelte action: `<war-combo-box use:comboBox={{ value, onValueChange }} />`. */
export function createComboBoxAction(
  node: ComboElement,
  params: BindingParams = {},
) {
  return applyComboBoxBinding(node, params);
}

/** Keeps the public name `comboBox` for existing imports. */
export { createComboBoxAction as comboBox };

/** Signal factory shape shared by Solid and similar libraries. */
export type CreateSignal = <T>(value: T) => [() => T, (next: T) => void];

/** Solid-style signals for the element: only the signal that changed notifies its readers. */
export function createWarComboBoxSignals(
  el: ComboElement,
  createSignal: CreateSignal,
) {
  const [value, setValue] = createSignal(el.value);
  const [inputValue, setInput] = createSignal(el.inputValue ?? '');
  const [open, setOpen] = createSignal(false);
  const [activeOption, setActive] = createSignal<string | null>(null);
  const binding = applyComboBoxBinding(el, {
    onValueChange: setValue,
    onInputValueChange: setInput,
    onOpenChange: setOpen,
    onActiveOptionChange: setActive,
  });
  return {
    value,
    inputValue,
    open,
    activeOption,
    dispose: () => binding.destroy(),
  };
}

/** Keeps the public name `bindComboBox` for existing imports. */
export { applyComboBoxBinding as bindComboBox };
