import type { WarColorPickerColor } from './color.js';
import type { SwatchesHost } from './features.js';

export type Full = Required<WarColorPickerColor>;

export type Rec = Record<string, unknown>;

export type Host = SwatchesHost & HTMLElement;

export type ThemeTokens = Record<string, string>;

export const rec = (host: object) => host as Rec;

export const str = (v: unknown, fallback: string): string =>
  typeof v === 'string' && v ? v : fallback;

export const kebab = (s: string) => s.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`);

export const camel = (s: string) =>
  s.replace(/-(\w)/g, (_, c: string) => c.toUpperCase());

export const priv = (host: Host) =>
  host as unknown as {
    color: Full;
    gesture: unknown;
    disabled: boolean;
    readonly: boolean;
    currentValue: string;
    format: string;
    setColor(v: WarColorPickerColor | string): void;
    event(n: string, d: unknown): void;
  };
