import type { SwatchesHost } from './features.js';
import { rec, type Full, str } from './war-color-picker-a11y-internals.js';
import { message, setAttr, R, setLabel } from './war-color-picker-a11y-messages.js';
import { valueTextFor } from './war-color-picker-a11y-naming.js';

/* ---- accessible text inputs (COLO-A08-F17) ---- */
const textInput = (host: SwatchesHost) =>
  host.shadowRoot?.querySelector<HTMLInputElement>(
    'input[aria-label="Hex color"], input[aria-label="Color value"]',
  ) ?? null;

export function inputErrors(host: SwatchesHost): void {
  const r = rec(host);
  const input = textInput(host);
  if (!input || input.getAttribute('aria-invalid') !== 'true') return;
  const id = input.getAttribute('aria-describedby');
  const note = id ? host.shadowRoot?.getElementById(id) : null;
  const custom = (r.errorMessages as Record<string, string> | undefined)
    ?.invalid;
  const text = custom ?? message(host, 'invalidColor');
  if (note && note.textContent !== text) note.textContent = text;
}

export function wireInputs(host: SwatchesHost): void {
  const root = host.shadowRoot!;
  let composing = false;
  const check = () => {
    const input = textInput(host);
    if (!input || composing || rec(host).validateOn !== 'input') return;
    const text = input.value.trim();
    const bad =
      text !== '' &&
      !(host as unknown as { parseAny(v: string): unknown }).parseAny(text);
    const was = (host as unknown as { invalid: boolean }).invalid;
    (host as unknown as { invalid: boolean }).invalid = bad;
    if (bad !== was) host.requestUpdate();
    if (bad && !was) {
      host.event('invalidInput', { value: text });
    }
  };
  root.addEventListener('compositionstart', () => (composing = true), true);
  root.addEventListener(
    'compositionend',
    () => {
      composing = false;
      check();
    },
    true,
  );
  root.addEventListener('input', check, true);
  host.addEventListener('invalidInput', (event) =>
    (rec(host).onInvalidInput as ((d: unknown) => void) | undefined)?.(
      (event as CustomEvent).detail,
    ),
  );
}


export /* ---- area as a two-axis control (COLO-A08-F03) ---- */
function areaSliders(host: SwatchesHost, c: Full): void {
  const area = host.shadowRoot?.querySelector<HTMLElement>(
    '[data-panel="area"] .area[role="slider"]',
  );
  if (!area) return;
  const split = rec(host).areaMode === 'split';
  const label = str(rec(host).areaLabel, message(host, 'area'));
  setAttr(area, 'aria-valuemin', '0');
  setAttr(area, 'aria-valuemax', '100');
  setAttr(area, 'aria-valuenow', String(R(c.s)));
  area.removeAttribute('aria-orientation');
  const section = area.parentElement!;
  let second = section.querySelector<HTMLElement>('.split-v');
  if (!split) {
    second?.remove();
    setLabel(area, label);
    setAttr(area, 'aria-valuetext', valueTextFor(host, 'sv'));
    area.removeAttribute('data-axis');
    return;
  }
  if (!second) {
    second = host.ownerDocument.createElement('div');
    second.className = 'split-v';
    second.setAttribute('role', 'slider');
    second.dataset.axis = 'v';
    second.setAttribute('aria-valuemin', '0');
    second.setAttribute('aria-valuemax', '100');
    second.setAttribute('aria-orientation', 'vertical');
    second.tabIndex = 0;
    section.append(second);
    ensureStyle(host);
  }
  area.dataset.axis = 's';
  setAttr(area, 'aria-label', message(host, 'saturation'));
  setAttr(area, 'aria-valuetext', message(host, 'percent', { n: R(c.s) }));
  setAttr(second, 'aria-label', message(host, 'brightness'));
  setAttr(second, 'aria-valuenow', String(R(c.v)));
  setAttr(second, 'aria-valuetext', message(host, 'percent', { n: R(c.v) }));
}

export function ensureStyle(host: SwatchesHost): void {
  const root = host.shadowRoot!;
  if (root.querySelector('style[data-a11y]')) return;
  const style = host.ownerDocument.createElement('style');
  style.dataset.a11y = '';
  style.textContent =
    '.split-v{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%)}' +
    '.split-v:focus-visible{clip-path:none;inline-size:24px;block-size:24px;outline:2px solid var(--war-color-on-surface)}' +
    '.sr-live{position:absolute;inline-size:1px;block-size:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}';
  root.append(style);
}
