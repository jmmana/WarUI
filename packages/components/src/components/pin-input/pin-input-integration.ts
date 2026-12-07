/** Framework-neutral integration helpers for WarPinInput. */
import { defineWarElement } from '../../base/registration.js';
import { WarPinInput } from './war-pin-input.js';

/** Events of the element with their typed details. */
export interface WarPinInputEventMap {
  'war-input': CustomEvent<{ value: string; complete: boolean }>;
  'war-change': CustomEvent<{ value: string }>;
  'war-complete': CustomEvent<{ value: string }>;
  'war-reject': CustomEvent<{ reason: 'charset' }>;
}

export interface PinInputModel {
  value?: string;
  length?: number;
  type?: 'numeric' | 'alphanumeric' | 'custom';
  label?: string;
  name?: string;
  disabled?: boolean;
}

/** Writes only the changed properties, so controlled renders never loop. */
export function applyPinInputModel(
  element: WarPinInput,
  model: PinInputModel,
): void {
  const target = element as unknown as Record<string, unknown>;
  for (const [key, value] of Object.entries(model))
    if (value !== undefined && target[key] !== value) target[key] = value;
}

/** Creates and configures the element without a build step. */
export function createPinInput(
  doc: Document,
  model: PinInputModel = {},
): WarPinInput {
  const element = doc.createElement('war-pin-input') as WarPinInput;
  applyPinInputModel(element, model);
  return element;
}

export interface PinInputControl {
  readonly value: string;
  readonly dirty: boolean;
  readonly touched: boolean;
  /** External update; does not emit and does not mark dirty by itself. */
  setValue(value: string): void;
  reset(): void;
  destroy(): void;
}

/** One two-way binding for React, Angular, Vue, Blazor and form libraries. */
export function bindPinInput(
  element: WarPinInput,
  options: {
    value?: string;
    onChange?: (value: string) => void;
    onBlur?: () => void;
  } = {},
): PinInputControl {
  const initial = options.value ?? element.value;
  element.setValue(initial);
  let current = element.value;
  let touched = false;
  const change = (event: Event): void => {
    current = (event as WarPinInputEventMap['war-change']).detail.value;
    options.onChange?.(current);
  };
  const blur = (): void => {
    touched = true;
    options.onBlur?.();
  };
  element.addEventListener('war-change', change);
  element.addEventListener('focusout', blur);
  return {
    get value() {
      return current;
    },
    get dirty() {
      return current !== initial;
    },
    get touched() {
      return touched;
    },
    setValue(value) {
      if (value === current) return;
      element.setValue(value);
      current = value;
    },
    reset() {
      element.setValue(initial);
      current = initial;
      touched = false;
    },
    destroy() {
      element.removeEventListener('war-change', change);
      element.removeEventListener('focusout', blur);
    },
  };
}

const escapeText = (text: string): string =>
  text.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);

/** Server markup: the element with a plain input that works before scripts load. */
export function renderPinInputToString(model: PinInputModel = {}): string {
  const length = model.length ?? 6;
  const label = escapeText(model.label ?? 'Verification code');
  const name = model.name ? ` name="${escapeText(model.name)}"` : '';
  const numeric = (model.type ?? 'numeric') === 'numeric';
  return `<war-pin-input length="${length}" label="${label}"${name}><input${name} maxlength="${length}" aria-label="${label}" inputmode="${numeric ? 'numeric' : 'text'}" autocomplete="one-time-code"></war-pin-input>`;
}

export interface PinInputAdapter<T> {
  toModel(code: string): T;
  fromModel(model: T): string;
}

export const pinInputAdapters = {
  string: {
    toModel: (code: string) => code,
    fromModel: (model: string) => model,
  } satisfies PinInputAdapter<string>,
  characters: {
    toModel: (code: string) => Array.from(code),
    fromModel: (model: string[]) => model.join(''),
  } satisfies PinInputAdapter<string[]>,
  /** `ABCD-EFGH` style groups of four. */
  dashed: {
    toModel: (code: string) => code.match(/.{1,4}/g)?.join('-') ?? '',
    fromModel: (model: string) => model.replace(/-/g, ''),
  } satisfies PinInputAdapter<string>,
};

/** Registers the element under another tag for micro-frontends. */
export function registerPinInputAs(name: string): void {
  defineWarElement(name, class extends WarPinInput {});
}

/** Mounts into a container and returns the function that removes it. */
export function mountPinInput(
  container: HTMLElement,
  model: PinInputModel = {},
): { element: WarPinInput; destroy: () => void } {
  const element = createPinInput(container.ownerDocument, model);
  container.append(element);
  return { element, destroy: () => element.remove() };
}

/** Loads and registers the component on demand. */
export async function loadPinInput(): Promise<typeof WarPinInput> {
  return (await import('./war-pin-input.js')).WarPinInput;
}
