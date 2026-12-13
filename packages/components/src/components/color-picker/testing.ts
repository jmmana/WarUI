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
export function getColorPicker(
  container: ParentNode,
  options: { name?: string; testId?: string } = {},
): ColorPickerHelper {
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
  const settle = async () => {
    await el.updateComplete;
    await Promise.resolve();
  };
  const set = (v: string) => el.setValue(v, { emit: true });
  const current = () => {
    const r = tryParseColor(el.currentValue);
    if (!r.ok) throw new Error('The picker holds an unparsable value');
    return r.color;
  };
  const slider = (part: string) =>
    el.shadowRoot?.querySelector<HTMLElement>(
      `[data-panel="${part}"] [role="slider"]`,
    );
  return {
    element: el,
    async open() {
      el.show();
      await settle();
    },
    async close() {
      el.hide();
      await settle();
    },
    async setValue(value) {
      set(value);
      await settle();
    },
    async typeHex(hex) {
      set(hex.startsWith('#') ? hex : `#${hex}`);
      await settle();
    },
    async setHue(degrees) {
      const c = current();
      set(
        `hsv(${degrees}, ${Math.round(c.s * 100) / 100}%, ${Math.round(c.v * 100) / 100}%)`,
      );
      await settle();
    },
    async setSaturationLightness(s, v) {
      set(`hsv(${current().h}, ${s}%, ${v}%)`);
      await settle();
    },
    async setAlpha(a) {
      const c = current();
      set(
        `hsv(${Math.round(c.h * 100) / 100}, ${Math.round(c.s * 100) / 100}%, ${Math.round(c.v * 100) / 100}%, ${a})`,
      );
      await settle();
    },
    async selectSwatch(target) {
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
      await settle();
    },
    getValue(format = 'hex') {
      return formatColor(current(), format);
    },
    async pressKey(part, key) {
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
