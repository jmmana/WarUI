/** Downloads the keyboard code of the dropdown when the pointer or focus first reaches it. */
import { devWarn } from '../../base/dev-warn.js';
import type * as Keys from './dropdown-keys.js';

export type DropdownKeys = typeof Keys;

const USE_EVENTS = ['pointerover', 'pointerdown', 'focusin'] as const;

let keys: DropdownKeys | undefined;
let pending: Promise<DropdownKeys | undefined> | undefined;

/** The keyboard code, when it can be used without waiting. */
export function getDropdownKeys(): DropdownKeys | undefined {
  return keys;
}

/** Registers the statically imported code, for the `full` entries. */
export function setDropdownKeys(provided: DropdownKeys): void {
  keys = provided;
}

/** Runs `task` now when the code is there, otherwise when it arrives. */
export function handleWithDropdownKeys(task: (keys: DropdownKeys) => void): void {
  if (keys) task(keys);
  else void loadDropdownKeys().then((loaded) => loaded && task(loaded));
}

/** Downloads the code once. Never rejects; after a failure the next call tries again. */
export function loadDropdownKeys(): Promise<DropdownKeys | undefined> {
  if (keys) return Promise.resolve(keys);
  return (pending ??= import('./dropdown-keys.js')
    .then(
      (module) => (keys ??= module),
      (error: unknown) => {
        devWarn('war-dropdown', `the keyboard code failed to load: ${String(error)}`);
        return undefined;
      },
    )
    .finally(() => (pending = undefined)));
}

function handleFirstUse(): void {
  void loadDropdownKeys();
}

/** Starts the download on the first sign of use of `target`. */
export function loadDropdownKeysOnUse(target: EventTarget): void {
  // The same function each time, so repeated calls add one listener.
  for (const type of USE_EVENTS)
    target.addEventListener(type, handleFirstUse, { passive: true });
}
