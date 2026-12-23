/**
 * Whether selection is on, and with which options. A list is selectable with
 * `selectionOptions`, or with a `selectionMode` that the app set itself; in the
 * second case the options are all their defaults. The public property is never
 * written. Small on purpose: the rows ask it on every draw.
 */
interface OptionsHost<T> {
  selectionOptions?: T;
  selectionMode?: string;
  hasAttribute?: (name: string) => boolean;
}

const DEFAULTS = Object.freeze({});

/** `multi` is the default: it is the app's own choice only as an attribute. */
export function getSelectionOptions<T extends object>(host: OptionsHost<T>): T | undefined {
  if (host.selectionOptions) return host.selectionOptions;
  const mode = host.selectionMode;
  const isChosen =
    mode === 'single' ||
    mode === 'checkbox' ||
    mode === 'multiple' ||
    (mode === 'multi' && !!host.hasAttribute?.('selection-mode'));
  return isChosen ? (DEFAULTS as T) : undefined;
}
