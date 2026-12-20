
import type { TransferCore, TransferCoreKey } from './transfer-package-types.js';

/** Keeps exactly one live instance across StrictMode style mount, unmount, remount. */
export function handleTransferInstanceTracker<T>(
  create: () => T,
  destroy: (instance: T) => void,
) {
  let current: T | undefined;
  let holders = 0;
  return {
    acquire(): () => void {
      holders++;
      current ??= create();
      let isReleased = false;
      return () => {
        if (isReleased) return;
        isReleased = true;
        holders--;
        if (holders === 0 && current !== undefined) {
          destroy(current);
          current = undefined;
        }
      };
    },
    get active(): number {
      return current === undefined ? 0 : 1;
    },
    get instance(): T | undefined {
      return current;
    },
  };
}

/** v-model:targetKeys style binding: every change emits a fresh array. */
export function handleTransferVModel<TItem>(
  core: TransferCore<TItem>,
  emit: (event: string, ...args: unknown[]) => void,
): () => void {
  let last = core.getState();
  return core.subscribe((s) => {
    if (s.targetKeys.join() !== last.targetKeys.join())
      emit('update:targetKeys', [...s.targetKeys]);
    if (
      s.selected.source.join() !== last.selected.source.join() ||
      s.selected.target.join() !== last.selected.target.join()
    )
      emit('selectChange', [...s.selected.source], [...s.selected.target]);
    last = s;
  });
}

/** The four ControlValueAccessor methods of the Angular adapter. */
export function handleTransferValueAccessor<TItem>(core: TransferCore<TItem>) {
  let onValueChange: (v: TransferCoreKey[]) => void = () => undefined;
  let onTouched: () => void = () => undefined;
  let isDisabled = false;
  core.subscribe((s) => onValueChange([...s.targetKeys]));
  return {
    writeValue: (v: readonly TransferCoreKey[] | null) =>
      core.setTargetKeys(v ?? []),
    registerOnChange: (fn: (v: TransferCoreKey[]) => void) => {
      onValueChange = fn;
    },
    registerOnTouched: (fn: () => void) => {
      onTouched = fn;
    },
    setDisabledState: (d: boolean) => {
      isDisabled = d;
    },
    touch: () => onTouched(),
    get disabled() {
      return isDisabled;
    },
  };
}

/** bind:targetKeys for Svelte: both directions settle synchronously. */
export function handleTransferBind<TItem>(
  core: TransferCore<TItem>,
  host: { get(): readonly TransferCoreKey[]; set(v: TransferCoreKey[]): void },
): () => void {
  core.setTargetKeys(host.get());
  return core.subscribe((s) => {
    if (s.targetKeys.join() !== host.get().join()) host.set([...s.targetKeys]);
  });
}

/** Solid style component: the body runs once, props are read through getters. */
export function handleTransferSolidComponent<P extends Record<string, unknown>>(
  body: (read: <K extends keyof P>(key: K) => P[K]) => void,
) {
  let runs = 0;
  return (props: P) => {
    runs++;
    if (runs === 1) body((key) => props[key]);
    return { runs: () => runs };
  };
}

/** Handles define war transfer list. */
export function handleDefineWarTransferList(
  tagName = 'war-transfer-list',
  registry: Pick<CustomElementRegistry, 'get' | 'define'> = customElements,
  base: CustomElementConstructor = customElements.get(
    'war-transfer-list',
  ) as CustomElementConstructor,
): boolean {
  if (registry.get(tagName)) return false;
  if (tagName === 'war-transfer-list') return false;
  registry.define(tagName, class extends base {});
  return true;
}

/** The single global the IIFE build adds. */
export function handleInstallTransferGlobal(
  target: Record<string, unknown>,
  api: Record<string, unknown>,
): string[] {
  const before = new Set(Object.keys(target));
  const ns = (target['WarUI'] as Record<string, unknown> | undefined) ?? {};
  ns['TransferList'] = api;
  target['WarUI'] = ns;
  return Object.keys(target).filter((k) => !before.has(k));
}

/** Adopts the structural sheet without creating style tags unless forced. */
export function handleTransferAdoptStyles(
  root: { adoptedStyleSheets?: CSSStyleSheet[]; append?(n: Node): void },
  cssText: string,
  options: { nonce?: string; doc?: Document } = {},
): 'adopted' | 'tag' {
  const Sheet = (
    globalThis as unknown as { CSSStyleSheet?: new () => CSSStyleSheet }
  ).CSSStyleSheet;
  if (Sheet && root.adoptedStyleSheets) {
    const sheet = new Sheet();
    if ('replaceSync' in sheet) {
      sheet.replaceSync(cssText);
      root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
      return 'adopted';
    }
  }
  const doc = options.doc ?? document;
  const tag = doc.createElement('style');
  if (options.nonce) tag.setAttribute('nonce', options.nonce);
  tag.textContent = cssText;
  root.append?.(tag);
  return 'tag';
}
