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

/**
 * Connects an element to callbacks and keeps it in step with the given params. Both the
 * Svelte action and the Solid helper below use it, so every framework reports the same events.
 */
export function bindComboBox(el: ComboElement, initial: BindingParams = {}) {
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
    params.onValueChange?.(
      typeof detail === 'string' ? detail : String(detail),
    );
    queueMicrotask(sync);
  };
  const onInput = (e: Event) => {
    const t = e.target as HTMLInputElement | null;
    if (t?.value !== undefined) params.onInputValueChange?.(t.value);
    queueMicrotask(sync);
  };
  const onKey = () => queueMicrotask(() => void el.updateComplete.then(sync));
  const onFilter = () => queueMicrotask(sync);
  el.addEventListener('war-change', onChange);
  el.addEventListener('input', onInput);
  el.addEventListener('keydown', onKey);
  el.addEventListener('war-filter-change', onFilter);
  el.addEventListener('click', onKey);
  const apply = (next: BindingParams) => {
    params = next;
    if (next.options && el.options !== next.options) el.options = next.options;
    if (next.value !== undefined && el.value !== next.value)
      el.value = next.value;
    if (next.disabled !== undefined) el.disabled = next.disabled;
    if (next.open !== undefined && next.open !== isOpen(el)) {
      if (next.open) el.show();
      else el.hide();
      void el.updateComplete.then(sync);
    }
  };
  apply(initial);
  return {
    update: apply,
    destroy() {
      el.removeEventListener('war-change', onChange);
      el.removeEventListener('input', onInput);
      el.removeEventListener('keydown', onKey);
      el.removeEventListener('war-filter-change', onFilter);
      el.removeEventListener('click', onKey);
    },
  };
}

/** Svelte action: `<war-combo-box use:comboBox={{ value, onValueChange }} />`. */
export function comboBox(node: ComboElement, params: BindingParams = {}) {
  return bindComboBox(node, params);
}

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
  const binding = bindComboBox(el, {
    onValueChange: setValue,
    onInputValueChange: setInput,
    onOpenChange: setOpen,
    onActiveOptionChange: setActive,
  });
  return { value, inputValue, open, activeOption, dispose: () => binding.destroy() };
}
