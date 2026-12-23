import type { WarColorPicker } from './war-color-picker.js';
import { formatColor, tryParseColor, type ColorFormat } from './color-utils.js';

/**
 * Testing helpers (subpath entry, never part of the main bundle). They find the
 * picker by accessible name first, fall back to test ids, and resolve after the
 * change callbacks have run.
 */
type Handle = WarColorPicker & {
  setValue(value: string | null, options?: { emit?: boolean }): void;
};
export interface ColorPickerHelper {
  element: Handle;
  open(): Promise<void>;
  close(): Promise<void>;
  setValue(value: string): Promise<void>;
  typeHex(hex: string): Promise<void>;
  setHue(degrees: number): Promise<void>;
  setSaturationLightness(s: number, v: number): Promise<void>;
  setAlpha(a: number): Promise<void>;
  selectSwatch(target: number | string): Promise<void>;
  getValue(format?: ColorFormat): string;
  pressKey(part: 'area' | 'hue' | 'alpha', key: string): Promise<void>;
}
/** Finds the picker by name, test id or position, or throws. */
function findPicker(
  container: ParentNode,
  options: { name?: string; testId?: string },
): Handle {
  const all = [...container.querySelectorAll<Handle>('war-color-picker')];
  const el =
    (options.name
      ? all.find(
          (e) =>
            (e.getAttribute('aria-label') ?? e.getAttribute('label')) ===
            options.name,
        )
      : undefined) ??
    (options.testId
      ? all.find((e) => e.getAttribute('data-testid') === options.testId)
      : undefined) ??
    (options.name || options.testId ? undefined : all[0]);
  if (!el)
    throw new Error('getColorPicker: no matching war-color-picker found');
  return el;
}

/** Clicks the swatch at an index or whose label contains the text. */
function clickSwatch(el: Handle, target: number | string): void {
  const list = [
    ...(el.shadowRoot?.querySelectorAll<HTMLElement>('.sw:not(.none)') ??
      []),
  ];
  const node =
    typeof target === 'number'
      ? list[target]
      : list.find((n) =>
          (n.getAttribute('aria-label') ?? '')
            .toLowerCase()
            .includes(target.toLowerCase()),
        );
  if (!node)
    throw new Error(`selectSwatch: no swatch for ${String(target)}`);
  node.click();
}

interface PickerContext {
  el: Handle;
  settle: () => Promise<void>;
  set: (v: string) => void;
  current: () => ReturnType<typeof tryParseColor> extends infer R
    ? R extends { ok: true; color: infer C }
      ? C
      : never
    : never;
}

/** Creates the value-changing actions of the test helper. */
function createValueActions({ settle, set, current }: PickerContext) {
  return {
    async setValue(value: string) {
      set(value);
      await settle();
    },
    async typeHex(hex: string) {
      set(hex.startsWith('#') ? hex : `#${hex}`);
      await settle();
    },
    async setHue(degrees: number) {
      const c = current();
      set(
        `hsv(${degrees}, ${Math.round(c.s * 100) / 100}%, ${Math.round(c.v * 100) / 100}%)`,
      );
      await settle();
    },
    async setSaturationLightness(s: number, v: number) {
      set(`hsv(${current().h}, ${s}%, ${v}%)`);
      await settle();
    },
    async setAlpha(a: number) {
      const c = current();
      set(
        `hsv(${Math.round(c.h * 100) / 100}, ${Math.round(c.s * 100) / 100}%, ${Math.round(c.v * 100) / 100}%, ${a})`,
      );
      await settle();
    },
    getValue(format: Parameters<typeof formatColor>[1] = 'hex') {
      return formatColor(current(), format);
    },
  };
}

/** Creates the open, close, swatch and key actions of the test helper. */
function createViewActions({ el, settle }: PickerContext) {
  const slider = (part: string) =>
    el.shadowRoot?.querySelector<HTMLElement>(
      `[data-panel="${part}"] [role="slider"]`,
    );
  return {
    async open() {
      el.show();
      await settle();
    },
    async close() {
      el.hide();
      await settle();
    },
    async selectSwatch(target: number | string) {
      clickSwatch(el, target);
      await settle();
    },
    async pressKey(part: string, key: string) {
      slider(part)?.dispatchEvent(
        new KeyboardEvent('keydown', {
          key,
          bubbles: true,
          composed: true,
          cancelable: true,
        }),
      );
      await settle();
    },
  };
}

/** Finds a picker and returns the helper that drives it in tests. */
export function getColorPicker(
  container: ParentNode,
  options: { name?: string; testId?: string } = {},
): ColorPickerHelper {
  const el = findPicker(container, options);
  const ctx: PickerContext = {
    el,
    settle: async () => {
      await el.updateComplete;
      await Promise.resolve();
    },
    set: (v: string) => el.setValue(v, { emit: true }),
    current: () => {
      const r = tryParseColor(el.currentValue);
      if (!r.ok) throw new Error('The picker holds an unparsable value');
      return r.color;
    },
  };
  return { element: el, ...createValueActions(ctx), ...createViewActions(ctx) };
}
