import type { WarColorPickerColor } from './color.js';
import type { SwatchesHost } from './features.js';
import { rec, localeOf } from './war-color-picker-i18n.js';

export type Full = Required<WarColorPickerColor>;

export type Host = SwatchesHost & HTMLElement;

export const priv = (host: SwatchesHost) =>
  host as unknown as {
    color: Full;
    disabled: boolean;
    readonly: boolean;
    input(c: WarColorPickerColor): void;
    commit(before: WarColorPickerColor): void;
    key(event: KeyboardEvent, panel: string): void;
    setColor(c: WarColorPickerColor | string): void;
    panelId: string;
  };


export const localizing = (host: Host): boolean => {
  const r = rec(host);
  return (
    localeOf(host).toLowerCase() !== 'en' ||
    Boolean(r.catalogs || r.showMessageKeys || r.channelLabelStyle)
  );
};

export const setText = (el: Element, text: string) => {
  if (el.textContent !== text) el.textContent = text;
};

export const setAttr = (el: Element, name: string, value: string) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};
