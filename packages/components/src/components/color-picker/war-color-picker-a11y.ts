import { WarColorPicker } from './war-color-picker.js';
import { features, type SwatchesHost } from './features.js';
import { normalize, type WarColorPickerColor } from './color.js';

type Rec = Record<string, unknown>;
type Full = Required<WarColorPickerColor>;
type Axis = 'h' | 's' | 'v' | 'a';
const rec = (host: SwatchesHost) => host as unknown as Rec;
const priv = (host: SwatchesHost) =>
  host as unknown as {
    color: Full;
    input(c: WarColorPickerColor): void;
    commit(before: WarColorPickerColor): void;
    disabled: boolean;
    readonly: boolean;
    alphaEnabled: boolean;
    isOpen: boolean;
  };

/** Default English strings; every user-facing accessibility string is a key here. */
export const A11Y_MESSAGES: Record<string, string> = {
  hue: 'Hue',
  alpha: 'Opacity',
  area: 'Saturation and value',
  saturation: 'Saturation',
  brightness: 'Brightness',
  degrees: '{n} degrees',
  hueText: '{n} degrees hue',
  opacity: '{n}% opacity',
  transparent: 'fully transparent',
  opaque: 'fully opaque',
  areaText: 'Saturation {s}%, brightness {v}%',
  blackNote: 'black, saturation has no effect',
  percent: '{n}%',
  mostlyTransparent: 'mostly transparent {name}',
};
const BUNDLES: Record<string, Record<string, string>> = {
  de: {
    hue: 'Farbton',
    alpha: 'Deckkraft',
    area: 'Sättigung und Helligkeit',
    saturation: 'Sättigung',
    brightness: 'Helligkeit',
    degrees: '{n} Grad',
    hueText: '{n} Grad Farbton',
    opacity: '{n} % Deckkraft',
    transparent: 'vollständig transparent',
    opaque: 'vollständig deckend',
    areaText: 'Sättigung {s} %, Helligkeit {v} %',
  },
  fr: {
    hue: 'Teinte',
    alpha: 'Opacité',
    area: 'Saturation et valeur',
    saturation: 'Saturation',
    brightness: 'Luminosité',
    degrees: '{n} degrés',
    hueText: 'teinte {n} degrés',
    opacity: 'opacité {n} %',
    transparent: 'totalement transparent',
    opaque: 'totalement opaque',
    areaText: 'Saturation {s} %, luminosité {v} %',
  },
  ja: {
    hue: '色相',
    alpha: '不透明度',
    area: '彩度と明度',
    saturation: '彩度',
    brightness: '明度',
    degrees: '{n}度',
    hueText: '色相{n}度',
    opacity: '不透明度{n}%',
    transparent: '完全に透明',
    opaque: '完全に不透明',
    areaText: '彩度{s}%、明度{v}%',
  },
  ar: {
    hue: 'التدرج',
    alpha: 'التعتيم',
    area: 'التشبع والسطوع',
    saturation: 'التشبع',
    brightness: 'السطوع',
    degrees: '{n} درجة',
    hueText: 'التدرج {n} درجة',
    opacity: 'التعتيم {n}%',
    transparent: 'شفاف تماما',
    opaque: 'معتم تماما',
    areaText: 'التشبع {s}%، السطوع {v}%',
  },
};
const warned = new WeakMap<object, Set<string>>();
/** Resolves one message: custom bundle, then locale bundle, then English. */
export function message(
  host: SwatchesHost,
  key: string,
  vars: Record<string, string | number> = {},
): string {
  const custom = rec(host).messages as Record<string, string> | undefined;
  const lang = String(rec(host).locale ?? '')
    .toLowerCase()
    .split('-')[0]!;
  let text = custom?.[key] ?? BUNDLES[lang]?.[key];
  if (text === undefined) {
    text = A11Y_MESSAGES[key] ?? key;
    if (lang && lang !== 'en' && rec(host).devWarnings !== false) {
      const seen = warned.get(host) ?? new Set<string>();
      warned.set(host, seen);
      if (!seen.has(key)) {
        seen.add(key);
        console.warn(`WarColorPicker: missing "${key}" for locale ${lang}.`);
      }
    }
  }
  return text.replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
}

const R = (n: number) => Math.round(n);
/** Alpha as a whole percentage; decimals round half up consistently. */
export const alphaPercent = (a: number) => R(Math.min(1, Math.max(0, a)) * 100);

function slider(host: SwatchesHost, panel: string): HTMLElement | null {
  return (
    host.shadowRoot?.querySelector<HTMLElement>(
      `[data-panel="${panel}"] [role="slider"]`,
    ) ?? null
  );
}
function setLabel(el: HTMLElement, label: string, labelledBy?: string): void {
  const ref = labelledBy ? findLabel(el, labelledBy) : undefined;
  if (ref) {
    el.setAttribute('aria-labelledby', ref);
    el.removeAttribute('aria-label');
  } else {
    el.removeAttribute('aria-labelledby');
    el.setAttribute('aria-label', label);
  }
}
function findLabel(el: HTMLElement, id: string): string | undefined {
  const root = el.getRootNode() as Document | ShadowRoot;
  const doc = el.ownerDocument;
  return root.getElementById?.(id) || doc.getElementById(id) ? id : undefined;
}
const setAttr = (el: Element, name: string, value: string) => {
  if (el.getAttribute(name) !== value) el.setAttribute(name, value);
};

/** Text of the alpha slider: percentage with the word opacity, with the 0 and 100 cases. */
export function alphaText(host: SwatchesHost, a: number): string {
  const p = alphaPercent(a);
  const custom = rec(host).formatAlphaText;
  if (typeof custom === 'function') {
    try {
      const out = (custom as (p: number, a: number) => string)(p, a);
      if (out) return String(out);
    } catch {
      /* falls back to the built-in text */
    }
  }
  return p === 0
    ? message(host, 'transparent')
    : p === 100
      ? message(host, 'opaque')
      : message(host, 'opacity', { n: p });
}

function after(host: SwatchesHost): void {
  const h = priv(host);
  const hue = slider(host, 'hue');
  if (hue) {
    setLabel(
      hue,
      String(rec(host).hueLabel ?? message(host, 'hue')),
      rec(host).ariaLabelledBy as string | undefined,
    );
    setAttr(hue, 'aria-valuenow', String(R(h.color.h)));
    setAttr(hue, 'aria-valuemin', '0');
    setAttr(hue, 'aria-valuemax', '360');
    setAttr(hue, 'aria-orientation', String(rec(host).sliderOrientation));
  }
  const alpha = slider(host, 'alpha');
  if (alpha) {
    setLabel(alpha, String(rec(host).alphaLabel ?? message(host, 'alpha')));
    setAttr(alpha, 'aria-valuemin', '0');
    setAttr(alpha, 'aria-valuemax', '100');
    setAttr(alpha, 'aria-valuenow', String(alphaPercent(h.color.a)));
    setAttr(alpha, 'aria-valuetext', alphaText(host, h.color.a));
  }
}

const AXIS_PROPS = [
  'hueLabel',
  'ariaLabelledBy',
  'alphaLabel',
  'formatAlphaText',
] as const;
for (const name of AXIS_PROPS)
  WarColorPicker.createProperty(name, { attribute: false });
Object.defineProperty(WarColorPicker.prototype, 'getAxisElement', {
  value(this: SwatchesHost, axis: string) {
    return (
      this.shadowRoot?.querySelector<HTMLElement>(
        `[data-panel="${axis}"] [role="slider"]`,
      ) ?? null
    );
  },
});
features.after.push(after);
export { normalize, type Axis };
