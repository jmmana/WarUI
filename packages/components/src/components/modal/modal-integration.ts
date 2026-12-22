import { WarModal } from './war-modal.js';

/** Style tokens the modal reads; every one has a working default. */
export const modalTokenNames = [
  'background',
  'backdrop',
  'blur',
  'border',
  'color',
  'duration',
  'easing',
  'font-family',
  'font-scale',
  'frame-height',
  'line-height',
  'max-height',
  'numeric',
  'offset',
  'padding',
  'radius',
  'severity',
  'shadow',
  'target',
  'width',
  'writing-mode',
  'z-index',
].map((name) => `--war-modal-${name}`);

/** Reads the token values an element currently resolves, as plain data. */
export function exportModalTokens(modal: HTMLElement): Record<string, string> {
  const style = modal.ownerDocument.defaultView?.getComputedStyle(modal);
  return Object.fromEntries(
    modalTokenNames.map((name) => [
      name,
      style?.getPropertyValue(name).trim() ?? '',
    ]),
  );
}

export interface ModalModel {
  open: boolean;
  returnValue: string;
}

export interface ModalAdapter<T> {
  toModel(value: T): ModalModel;
  fromModel(model: ModalModel): T;
}

/** Converts host state shapes to and from the modal model. */
export const modalAdapters = {
  boolean: {
    toModel: (open) => ({ open, returnValue: '' }),
    fromModel: (model) => model.open,
  } satisfies ModalAdapter<boolean>,
  /** `null` is closed; any id opens. */
  selection: {
    toModel: (id) => ({ open: id !== null, returnValue: id ?? '' }),
    fromModel: (model) => (model.open ? model.returnValue : null),
  } satisfies ModalAdapter<string | null>,
};

/** Keeps a host value and a controlled modal in sync; returns an unbind. */
function createModalBinding<T>(
  modal: WarModal,
  adapter: ModalAdapter<T>,
  value: T,
  onChange: (value: T) => void,
): () => void {
  modal.controlled = true;
  modal.open = adapter.toModel(value).open;
  const listen = (event: Event) => {
    // Nested overlays bubble the same event.
    if (event.target !== modal) return;
    const { open, returnValue } = (event as CustomEvent<ModalModel>).detail;
    modal.open = open;
    onChange(adapter.fromModel({ open, returnValue }));
  };
  modal.addEventListener('war-open-change', listen);
  return () => modal.removeEventListener('war-open-change', listen);
}
// The public name stays; the function follows the verb + object standard.
export { createModalBinding as bindModal };

/** Registers the modal under another tag prefix, for micro-frontends. */
export function defineModalAs(
  prefix: string,
  registry: CustomElementRegistry = customElements,
): string {
  const tag = `${prefix}-modal`;
  if (!registry.get(tag)) registry.define(tag, class extends WarModal {});
  return tag;
}

const settle = async (modal: WarModal) => {
  await modal.updateComplete;
  await modal.updateComplete;
};

/** Framework-neutral test helpers; no internal selectors needed in tests. */
export const modalTestUtils = {
  async open(modal: WarModal): Promise<void> {
    modal.show();
    await settle(modal);
  },
  async press(modal: WarModal, value: string): Promise<void> {
    modal.activate(value);
    await settle(modal);
  },
  async escape(modal: WarModal): Promise<void> {
    modal.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Escape', cancelable: true }),
    );
    await settle(modal);
  },
  state: (modal: WarModal) => modal.getState(),
};

/** States worth capturing in visual regression runs. */
export const modalReferenceStates: Record<string, Partial<WarModal>> = {
  default: {},
  loading: { loading: true },
  empty: { empty: true },
  invalid: { invalid: true },
  danger: { severity: 'danger' },
  fullscreen: { fullscreen: true },
  highContrast: { theme: 'high-contrast' },
};
