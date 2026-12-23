/* `map.interactions`: it keeps what was asked for, loaded or not. */
import type { GeoMapHost } from './geo-map-host.js';
import type {
  WarGeoInteractionOptions,
  WarGeoInteractions,
  WarGeoKeyBinding,
  WarGeoKeyboardOptions,
} from './geo-map-types.js';

/** The key `gone` names, or without one the action. */
function isSameKey(
  item: WarGeoKeyBinding,
  gone: Partial<WarGeoKeyBinding>,
): boolean {
  if (!gone.key && !gone.code) return item.action === gone.action;
  return (
    item.key?.toLowerCase() === gone.key?.toLowerCase() &&
    item.code === gone.code &&
    !item.ctrlKey === !gone.ctrlKey &&
    !item.metaKey === !gone.metaKey &&
    !item.altKey === !gone.altKey &&
    !item.shiftKey === !gone.shiftKey
  );
}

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
            (item) => !isSameKey(item, binding),
          ),
        }),
      getBindings: () =>
        host
          .feature<typeof import('./features/bindings.js')>('bindings')
          ?.getBindings(host) ?? [...(keyboard.bindings ?? [])],
    },
  };
}
