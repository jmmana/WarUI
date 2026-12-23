/* Keys of the application (loaded when `interactions` is set) and their legend. */
import { html, nothing } from 'lit';
import { en } from '@warlockcode/warui-core/i18n/messages/geo-map-navigation';
import { registerMessages } from '../../../base/messages.js';
import { applyBoundsZoom } from '../geo-map-actions.js';
import { formatKeys, getMatch, resolveBindings } from '../geo-map-bindings.js';
import type { GeoMapHost } from '../geo-map-host.js';
import type { GeoTarget } from '../geo-map-input.js';
import type { WarGeoKeyAction, WarGeoKeyBinding } from '../geo-map-types.js';
import * as keyboard from './keyboard.js';

registerMessages('geoMap', 'en', en);

/** Built-in actions that are what a key of the map already does. */
const KEY_OF: Readonly<Record<string, string>> = {
  zoomIn: '+',
  zoomOut: '-',
  reset: '0',
  back: 'Backspace',
  dismiss: 'Escape',
};

const PAN: Readonly<Record<string, string>> = {
  panLeft: 'ArrowLeft',
  panRight: 'ArrowRight',
  panUp: 'ArrowUp',
  panDown: 'ArrowDown',
};

const reported = new WeakMap<GeoMapHost, unknown>();

/** Resolves the keys, reporting each change that met another key. */
function getResolved(host: GeoMapHost) {
  const options = host.interactionOptions?.keyboard ?? {};
  const result = resolveBindings(options);
  if (reported.get(host) !== host.interactionOptions) {
    reported.set(host, host.interactionOptions);
    queueMicrotask(() => {
      for (const conflict of result.conflicts) {
        host.emit('keybinding-conflict', conflict);
        if (options.legend)
          host.announcement = host.formatText(
            conflict.reason === 'reserved'
              ? 'geoMapKeyReserved'
              : 'geoMapKeyReplaced',
            { keys: formatKeys(conflict.binding) },
          );
      }
    });
  }
  return result.bindings;
}

/** A copy of the keys in effect that can be written as JSON. */
export function getBindings(host: GeoMapHost): WarGeoKeyBinding[] {
  return getResolved(host).map((binding) => {
    const copy = { ...binding };
    delete copy.run;
    return copy;
  });
}

/** Zooms to the chosen regions; false when none is chosen. */
function applySelectionZoom(host: GeoMapHost): boolean {
  const chosen = host.model.regions.filter((r) => host.selected.includes(r.id));
  if (!chosen.length) return false;
  applyBoundsZoom(host, [
    Math.min(...chosen.map((r) => r.bounds[0])),
    Math.min(...chosen.map((r) => r.bounds[1])),
    Math.max(...chosen.map((r) => r.bounds[2])),
    Math.max(...chosen.map((r) => r.bounds[3])),
  ]);
  return true;
}

/** Runs a built-in action; false lets the key through. */
function applyAction(
  host: GeoMapHost,
  action: string,
  target: GeoTarget,
): boolean {
  const isItem = target.key !== undefined || target.marker !== undefined;
  const pan = PAN[action];
  if (pan) return keyboard.handleKey(host, pan, target);
  if (action === 'activate')
    return isItem && keyboard.handleKey(host, 'Enter', target);
  if (action === 'zoomToSelection') return applySelectionZoom(host);
  const key = KEY_OF[action];
  return !!key && keyboard.handleKey(host, key, target);
}

/** Does what the key is bound to, and keeps a used key from the page. */
export function handleKey(
  host: GeoMapHost,
  event: KeyboardEvent,
  target: GeoTarget,
): void {
  const binding = getMatch(getResolved(host), event);
  if (!binding) return;
  const run: WarGeoKeyAction | undefined =
    binding.run ?? host.interactionOptions?.keyboard?.actions?.[binding.action];
  const isUsed = run
    ? run(host, event) !== false
    : applyAction(host, binding.action, target);
  if (isUsed) event.preventDefault();
}

/** The keys in effect, one line per action. */
function getLines(host: GeoMapHost): [string, string][] {
  const lines = new Map<string, { label: string; keys: string[] }>();
  for (const binding of getResolved(host)) {
    const text =
      binding.label || host.formatText(`geoMapKey_${binding.action}`);
    const line = lines.get(binding.action) ?? {
      // An action of the application has no message: its name is shown.
      label: text.startsWith('geoMapKey_') ? binding.action : text,
      keys: [],
    };
    line.keys.push(formatKeys(binding));
    lines.set(binding.action, line);
  }
  return [...lines.values()].map(({ label, keys }) => [keys.join(' '), label]);
}

/** The description of the map, from the keys in effect. */
export function getHelp(host: GeoMapHost): string {
  const lines = getLines(host);
  return lines.length
    ? lines.map(([keys, label]) => `${keys}: ${label}.`).join(' ')
    : host.formatText('geoMapNoKeys');
}

/** Turns the shortcuts of one character on or off. */
function setSingleKeys(host: GeoMapHost, isOn: boolean): void {
  host.interactionOptions = {
    ...host.interactionOptions,
    keyboard: { ...host.interactionOptions?.keyboard, singleKeys: isOn },
  };
}

/** The legend of the keys, with the switch of the single ones. */
export function render(host: GeoMapHost) {
  const options = host.interactionOptions?.keyboard;
  if (!options?.legend) {
    getResolved(host);
    return nothing;
  }
  return html`<div class="keys" part="keys">
    <dl>
      ${getLines(host).map(
        ([keys, label]) =>
          html`<div>
            <dt><kbd>${keys}</kbd></dt>
            <dd>${label}</dd>
          </div>`,
      )}
    </dl>
    <label
      ><input
        type="checkbox"
        .checked=${options.singleKeys !== false}
        @change=${(event: Event) => setSingleKeys(host, (event.target as HTMLInputElement).checked)}
      />
      ${host.formatText('geoMapSingleKeys')}</label
    >
  </div>`;
}
