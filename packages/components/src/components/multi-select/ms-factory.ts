/** Vanilla factory and adapter naming helpers for WarMultiSelect (A21). */

export interface MultiSelectHandle {
  element: HTMLElement;
  getValue(): readonly unknown[];
  setValue(value: readonly unknown[]): void;
  destroy(): void;
}

export interface MultiSelectFactoryOptions {
  items: readonly unknown[];
  value?: readonly unknown[];
  placeholder?: string;
  onChange?: (value: readonly unknown[]) => void;
}

/** Mounts a war-multi-select into a host element and returns a small handle. */
export function createMultiSelect(
  host: HTMLElement,
  options: MultiSelectFactoryOptions,
  tag = 'war-multi-select',
): MultiSelectHandle {
  const el = host.ownerDocument.createElement(tag) as HTMLElement & {
    options: readonly unknown[];
    value: readonly unknown[];
    placeholder: string;
  };
  el.options = options.items;
  if (options.value) el.value = options.value;
  if (options.placeholder) el.placeholder = options.placeholder;
  const listener = (ev: Event): void =>
    options.onChange?.(
      (ev as CustomEvent<{ value: readonly unknown[] }>).detail.value,
    );
  el.addEventListener('war-change', listener);
  host.append(el);
  return {
    element: el,
    getValue: () => el.value,
    setValue: (v) => {
      el.value = v;
    },
    destroy: () => {
      el.removeEventListener('war-change', listener);
      el.remove();
    },
  };
}

const kebab = (s: string): string =>
  s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);
const pascal = (s: string): string => s.charAt(0).toUpperCase() + s.slice(1);

export interface MultiSelectAdapterNames {
  core: string;
  webComponent: string;
  react: string;
  angular: string;
  blazor: string;
}

/** Name of one option in each adapter, from its core camelCase name. */
export function multiSelectAdapterNames(
  prop: string,
  kind: 'option' | 'event' = 'option',
): MultiSelectAdapterNames {
  if (kind === 'event')
    return {
      core: prop,
      webComponent: `war-${kebab(prop)}`,
      react: `on${pascal(prop)}`,
      angular: `(${prop})`,
      blazor: `On${pascal(prop)}`,
    };
  return {
    core: prop,
    webComponent: kebab(prop),
    react: prop,
    angular: `[${prop}]`,
    blazor: pascal(prop),
  };
}

/** Rows of the parity matrix for the given names. */
export function multiSelectParityMatrix(
  options: readonly string[],
  events: readonly string[],
): readonly (MultiSelectAdapterNames & { kind: 'option' | 'event' })[] {
  return [
    ...options.map((o) => ({
      ...multiSelectAdapterNames(o),
      kind: 'option' as const,
    })),
    ...events.map((e) => ({
      ...multiSelectAdapterNames(e, 'event'),
      kind: 'event' as const,
    })),
  ];
}
