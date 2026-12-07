import { defineWarElement } from '../../base/registration.js';
import {
  WarCheckboxGroup,
  type WarCheckboxGroupSelectionDetail,
} from './war-checkbox-group.js';

/** Typed events of war-checkbox-group for `addEventListener` helpers. */
export interface WarCheckboxGroupEventMap {
  'war-checkbox-group-input': CustomEvent<WarCheckboxGroupSelectionDetail>;
  'war-checkbox-group-change': CustomEvent<WarCheckboxGroupSelectionDetail>;
  'war-checkbox-group-load-error': CustomEvent<{ error: unknown }>;
}

/** Adds a typed listener and returns its cleanup function. */
export function onCheckboxGroup<K extends keyof WarCheckboxGroupEventMap>(
  group: WarCheckboxGroup,
  type: K,
  listener: (event: WarCheckboxGroupEventMap[K]) => void,
): () => void {
  const handler = listener as EventListener;
  group.addEventListener(type, handler);
  return () => group.removeEventListener(type, handler);
}

/** Minimal store contract covering form libraries and state containers. */
export interface CheckboxGroupStore {
  get(): readonly unknown[];
  set(value: readonly unknown[]): void;
  subscribe?(listener: () => void): () => void;
}

/** Binds the group, in controlled mode, to a store. Returns the cleanup. */
export function bindCheckboxGroup(
  group: WarCheckboxGroup,
  store: CheckboxGroupStore,
): () => void {
  const pull = (): void => {
    group.value = [...store.get()];
  };
  pull();
  const off = onCheckboxGroup(group, 'war-checkbox-group-input', (event) => {
    if (event.target !== group || event.defaultPrevented) return;
    const next = event.detail.value;
    if (next.length > group.max) return;
    store.set(next);
    pull();
  });
  const unsubscribe = store.subscribe?.(pull);
  return () => {
    off();
    unsubscribe?.();
  };
}

/** Creates a reusable adapter from any row shape to checkbox options. */
export function createCheckboxGroupAdapter<Row>(
  map: (row: Row) => { value: unknown; label: string; disabled?: boolean },
  rows: (data: unknown) => readonly Row[] = (data) => data as readonly Row[],
): (data: unknown) => readonly unknown[] {
  return (data) => rows(data).map(map);
}

function escapeHtml(text: string): string {
  return text.replace(
    /[&<>"']/g,
    (char) => `&#${char.charCodeAt(0).toString()};`,
  );
}

/**
 * Server-side first view: an accessible static fieldset inside the element,
 * replaced by the live view after the options arrive on the client.
 */
export function renderCheckboxGroupStatic(
  label: string,
  options: readonly { value: string; label: string }[],
  selected: readonly string[] = [],
): string {
  const items = options
    .map(
      (option) =>
        `<label><input type="checkbox" value="${escapeHtml(option.value)}"${selected.includes(option.value) ? ' checked' : ''}> ${escapeHtml(option.label)}</label>`,
    )
    .join('');
  const data = JSON.stringify(options).replace(/</g, '\\u003c');
  return `<war-checkbox-group label="${escapeHtml(label)}"><script type="application/json">${data}</script><fieldset><legend>${escapeHtml(label)}</legend>${items}</fieldset></war-checkbox-group>`;
}

/**
 * Registers a scoped copy under another prefix, so several apps or versions
 * can share a page.
 */
export function registerCheckboxGroupAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-checkbox-group`;
  if (registry.get(tag)) return tag;
  return defineWarElement('checkbox-group', class extends WarCheckboxGroup {}, {
    prefix,
    registry,
  });
}

/** Framework-neutral test driver that does not depend on internal markup. */
export function createCheckboxGroupDriver(group: WarCheckboxGroup) {
  const settled = async (): Promise<void> => {
    await group.updateComplete;
  };
  const inputs = (): HTMLInputElement[] => [
    ...group.shadowRoot!.querySelectorAll<HTMLInputElement>(
      '[data-value-index] input',
    ),
  ];
  return {
    settled,
    async setOptions(options: readonly unknown[]): Promise<void> {
      group.options = options;
      await settled();
    },
    async toggle(label: string): Promise<void> {
      await settled();
      const input = inputs().find((item) =>
        item.closest('label')?.textContent?.includes(label),
      );
      if (!input) throw new Error(`No checkbox labelled ${label}`);
      input.click();
      await settled();
    },
    values: (): readonly unknown[] => group.selectedValues,
  };
}
