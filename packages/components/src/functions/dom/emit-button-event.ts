import type { WarButton } from '../../components/button/war-button.js';

/** Dispatches a composed `war-<name>` event through the host's own `emit`. */
export function emitButtonEvent<T>(
  host: WarButton,
  name: string,
  detail: T,
  options?: { cancelable?: boolean },
): boolean {
  return (
    host as unknown as {
      emit(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
    }
  ).emit(name, detail, options);
}
