import { WarIconButton } from './war-icon-button.js';
import type { IconButtonModel } from './icon-button-binding.js';

/** F08: every event the element raises, with its detail type. */
export interface IconButtonEventMap {
  'war-icon-button-click': CustomEvent<{ type: string }>;
  'war-icon-button-toggle': CustomEvent<{ active: boolean }>;
  'war-icon-button-error': CustomEvent<{ reason: string; icon: string }>;
  'war-icon-button-localechange': CustomEvent<{ locale: string; dir: string }>;
}

export const ICON_BUTTON_EVENTS = [
  'war-icon-button-click',
  'war-icon-button-toggle',
  'war-icon-button-error',
  'war-icon-button-localechange',
] as const;

/** F08: a typed listener; returns the unsubscribe function. */
export function onIconButtonEvent<K extends keyof IconButtonEventMap>(
  el: WarIconButton,
  type: K,
  handler: (event: IconButtonEventMap[K]) => void,
): () => void {
  const listener = (e: Event): void => handler(e as IconButtonEventMap[K]);
  el.addEventListener(type, listener);
  return () => el.removeEventListener(type, listener);
}

/** F09: converts between a legacy API shape and the model, both ways. */
export interface IconButtonAdapter<T> {
  readonly name: string;
  toModel(data: T): IconButtonModel;
  fromModel(model: IconButtonModel): T;
}

export interface LegacyToolbarItem {
  title: string;
  glyph: string;
  enabled: boolean;
  checked: boolean;
}

export interface MenuEntry {
  text: string;
  iconName: string;
  isDisabled?: boolean;
  selected?: boolean;
}

export const ICON_BUTTON_ADAPTERS = {
  legacy: {
    name: 'legacy',
    toModel: (d: LegacyToolbarItem): IconButtonModel => ({
      label: d.title,
      icon: d.glyph,
      disabled: !d.enabled,
      toggle: true,
      active: d.checked,
    }),
    fromModel: (m: IconButtonModel): LegacyToolbarItem => ({
      title: m.label,
      glyph: m.icon ?? '',
      enabled: !m.disabled,
      checked: Boolean(m.active),
    }),
  } satisfies IconButtonAdapter<LegacyToolbarItem>,
  menu: {
    name: 'menu',
    toModel: (d: MenuEntry): IconButtonModel => ({
      label: d.text,
      icon: d.iconName,
      disabled: Boolean(d.isDisabled),
      toggle: true,
      active: Boolean(d.selected),
    }),
    fromModel: (m: IconButtonModel): MenuEntry => ({
      text: m.label,
      iconName: m.icon ?? '',
      isDisabled: Boolean(m.disabled),
      selected: Boolean(m.active),
    }),
  } satisfies IconButtonAdapter<MenuEntry>,
};

/** F09: a custom adapter from two plain functions. */
export function defineIconButtonAdapter<T>(
  name: string,
  toModel: (data: T) => IconButtonModel,
  fromModel: (model: IconButtonModel) => T,
): IconButtonAdapter<T> {
  return { name, toModel, fromModel };
}

/** F10: registers the element under a prefixed tag so two versions can coexist. */
export const scopes = new Map<string, string>();

export function defineScopedIconButton(prefix: string): string {
  if (!/^[a-z][a-z0-9]*$/.test(prefix))
    throw new Error(`invalid prefix "${prefix}"`);
  const tag = `${prefix}-icon-button`;
  if (!customElements.get(tag)) {
    customElements.define(tag, class extends WarIconButton {});
    scopes.set(prefix, tag);
  }
  return tag;
}

export function scopedIconButtonTags(): string[] {
  return [...scopes.values()];
}

/** F10: a container that cleans up what it mounted. */
export function createIconButtonContainer(
  host: HTMLElement,
  tag = 'war-icon-button',
): { mount(model: IconButtonModel): HTMLElement; dispose(): void } {
  const mounted: HTMLElement[] = [];
  return {
    mount(model) {
      const el = host.ownerDocument.createElement(tag);
      el.setAttribute('label', model.label);
      if (model.icon) el.setAttribute('icon', model.icon);
      host.append(el);
      mounted.push(el);
      return el;
    },
    dispose() {
      for (const el of mounted) el.remove();
      mounted.length = 0;
    },
  };
}

/** F11 and A09-F06: features load on first use, once, with a fallback on failure. */
export interface IconButtonFeature {
  readonly name: string;
  /** Approximate size in bytes, reported by the docs readout. */
  readonly bytes: number;
  load(): Promise<unknown>;
}

export interface IconButtonLoader {
  use(name: string): Promise<'loaded' | 'cached' | 'fallback'>;
  readonly loaded: readonly string[];
  readonly bytes: number;
  readonly calls: number;
}

export function createIconButtonLoader(
  features: readonly IconButtonFeature[],
  onFallback?: (name: string, error: unknown) => void,
): IconButtonLoader {
  const pending = new Map<string, Promise<'loaded' | 'fallback'>>();
  const loaded: string[] = [];
  let calls = 0;
  return {
    async use(name) {
      calls += 1;
      const known = pending.get(name);
      if (known) return loaded.includes(name) ? 'cached' : known;
      const feature = features.find((f) => f.name === name);
      if (!feature) return 'fallback';
      const run = feature.load().then(
        () => {
          loaded.push(name);
          return 'loaded' as const;
        },
        (error: unknown) => {
          pending.delete(name);
          onFallback?.(name, error);
          return 'fallback' as const;
        },
      );
      pending.set(name, run);
      return run;
    },
    get loaded() {
      return loaded;
    },
    get bytes() {
      return features
        .filter((f) => loaded.includes(f.name))
        .reduce((sum, f) => sum + f.bytes, 0);
    },
    get calls() {
      return calls;
    },
  };
}
