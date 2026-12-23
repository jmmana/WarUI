import { type SwatchesHost, features } from './features.js';
import { WarColorPicker } from './war-color-picker.js';
import { normalize } from './color.js';
import { onKey } from './war-color-picker-a11y-keyboard.js';
import { priv, str, rec, type Axis } from './war-color-picker-a11y-internals.js';
import { wireLive } from './war-color-picker-a11y-live.js';
import { runAudit, contrastReport } from './war-color-picker-a11y-contrast.js';
import { wireInputs, inputErrors, areaSliders } from './war-color-picker-a11y-inputs.js';
import { slider, setLabel, message, setAttr, R, alphaPercent } from './war-color-picker-a11y-messages.js';
import { alphaText, valueTextFor, colorName } from './war-color-picker-a11y-naming.js';

const wired = new WeakSet<object>();

function wire(host: SwatchesHost): void {
  if (wired.has(host) || !host.shadowRoot) return;
  wired.add(host);
  host.shadowRoot.addEventListener(
    'keydown',
    (event) => onKey(host, event as KeyboardEvent),
    true,
  );
}


function after(host: SwatchesHost): void {
  const h = priv(host);
  wireLive(host);
  wire(host);
  runAudit(host);
  if (!inputsWired.has(host) && host.shadowRoot) {
    inputsWired.add(host);
    wireInputs(host);
  }
  inputErrors(host);
  const hue = slider(host, 'hue');
  if (hue) {
    setLabel(
      hue,
      str(rec(host).hueLabel, message(host, 'hue')),
      rec(host).ariaLabelledBy as string | undefined,
    );
    setAttr(hue, 'aria-valuenow', String(R(h.color.h)));
    setAttr(hue, 'aria-valuemin', '0');
    setAttr(hue, 'aria-valuemax', '360');
    setAttr(hue, 'aria-orientation', String(rec(host).sliderOrientation));
  }
  const alpha = slider(host, 'alpha');
  if (alpha) {
    setLabel(alpha, str(rec(host).alphaLabel, message(host, 'alpha')));
    setAttr(alpha, 'aria-valuemin', '0');
    setAttr(alpha, 'aria-valuemax', '100');
    setAttr(alpha, 'aria-valuenow', String(alphaPercent(h.color.a)));
    setAttr(alpha, 'aria-valuetext', alphaText(host, h.color.a));
  }
  if (hue) {
    const text = valueTextFor(host, 'h');
    if (
      rec(host).colorNameMode ||
      rec(host).valueTextFormat ||
      rec(host).verbosity !== undefined
    )
      setAttr(hue, 'aria-valuetext', text);
  }
  areaSliders(host, h.color);
  const locale = str(rec(host).locale, '');
  const seen = locales.get(host);
  locales.set(host, locale);
  if (seen !== undefined && seen !== locale) {
    const detail = { locale, previous: seen };
    host.event('localeChange', detail);
    (rec(host).onLocaleChange as ((d: unknown) => void) | undefined)?.(detail);
  }
}

const inputsWired = new WeakSet<object>();

const locales = new WeakMap<object, string>();


const AXIS_PROPS = [
  'hueLabel',
  'ariaLabelledBy',
  'alphaLabel',
  'formatAlphaText',
  'areaMode',
  'areaLabel',
  'colorNameMode',
  'valueTextFormat',
  'valueTextOrder',
  'colorNamer',
  'keyboardStepPerAxis',
  'fineStep',
  'wrapHue',
  'onKeyStep',
  'pageStepPerAxis',
  'homeEndAxisInArea',
  'areaCornerKeys',
  'onLocaleChange',
  'auditContrast',
  'onContrastAudit',
  'showContrastAgainst',
  'validateOn',
  'errorMessages',
  'onInvalidInput',
  'announceChanges',
  'announceDebounceMs',
  'onAnnounce',
  'announceProgrammatic',
  'verbosity',
  'persistVerbosity',
  'messages',
  'locale',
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

Object.defineProperty(WarColorPicker.prototype, 'runContrastAudit', {
  value(this: SwatchesHost) {
    return contrastReport(this);
  },
});

Object.defineProperty(WarColorPicker.prototype, 'getColorName', {
  value(this: SwatchesHost) {
    return colorName(this);
  },
});

features.after.push(after);

export { normalize, type Axis };
export { A11Y_MESSAGES, message, alphaPercent } from './war-color-picker-a11y-messages.js';
export { alphaText, descriptiveName, colorName, verbosity } from './war-color-picker-a11y-naming.js';
export type { ContrastEntry } from './war-color-picker-a11y-contrast.js';
export { wcagRatio, contrastReport } from './war-color-picker-a11y-contrast.js';
