/* `map.interactions`: it keeps what was asked for, loaded or not. */
import type { GeoMapHost } from './geo-map-host.js';
import type {
  WarGeoInteractionOptions,
  WarGeoInteractions,
  WarGeoKeyBinding,
  WarGeoKeyboardOptions,
} from './geo-map-types.js';

/** Builds the object `map.interactions` answers with. */
export function createInteractions(
  host: GeoMapHost,
  options: WarGeoInteractionOptions,
  apply: (next: WarGeoInteractionOptions) => void,
): WarGeoInteractions {
  const keyboard: WarGeoKeyboardOptions = options.keyboard ?? {};
  const change = (next: WarGeoKeyboardOptions) =>
    apply({ ...options, keyboard: { ...keyboard, ...next } });
  return {
    keyboard: {
      ...keyboard,
      addBinding: (binding: WarGeoKeyBinding) =>
        change({ bindings: [...(keyboard.bindings ?? []), binding] }),
      removeBinding: (binding) =>
        change({
          removed: [...(keyboard.removed ?? []), binding],
          bindings: keyboard.bindings?.filter(
            (item) =>
              item.key !== binding.key ||
              item.code !== binding.code ||
              (binding.action !== undefined && item.action !== binding.action),
          ),
        }),
      getBindings: () =>
        host
          .feature<typeof import('./features/bindings.js')>('bindings')
          ?.getBindings(host) ?? [...(keyboard.bindings ?? [])],
    },
  };
}
