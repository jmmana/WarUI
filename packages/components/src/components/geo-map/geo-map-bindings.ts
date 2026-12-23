/* The keys in effect: presets, matching, the reserved ones and conflicts. */
import type {
  WarGeoKeyBinding,
  WarGeoKeyboardOptions,
} from './geo-map-types.js';

const createBinding = (key: string, action: string): WarGeoKeyBinding => ({
  key,
  action,
});
const createCodeBinding = (code: string, action: string): WarGeoKeyBinding => ({
  code,
  action,
});

const COMMON = [
  createBinding('ArrowLeft', 'panLeft'),
  createBinding('ArrowRight', 'panRight'),
  createBinding('ArrowUp', 'panUp'),
  createBinding('ArrowDown', 'panDown'),
  createBinding('+', 'zoomIn'),
  createBinding('=', 'zoomIn'),
  createBinding('-', 'zoomOut'),
  createBinding('0', 'reset'),
  createBinding('Backspace', 'back'),
  createBinding('Escape', 'dismiss'),
  createBinding('Enter', 'activate'),
  createBinding(' ', 'activate'),
];

export const PRESETS: Readonly<Record<string, readonly WarGeoKeyBinding[]>> = {
  default: COMMON,
  // By physical key, so the square is where it is on any layout.
  wasd: [
    ...COMMON,
    createCodeBinding('KeyA', 'panLeft'),
    createCodeBinding('KeyD', 'panRight'),
    createCodeBinding('KeyW', 'panUp'),
    createCodeBinding('KeyS', 'panDown'),
    createBinding('e', 'zoomIn'),
    createBinding('q', 'zoomOut'),
    createBinding('f', 'zoomToSelection'),
  ],
  vim: [
    ...COMMON,
    createBinding('h', 'panLeft'),
    createBinding('l', 'panRight'),
    createBinding('k', 'panUp'),
    createBinding('j', 'panDown'),
    createBinding('f', 'zoomToSelection'),
  ],
};

/** Keys of the browser or the screen reader: a binding cannot take them. */
export function isReserved(binding: WarGeoKeyBinding): boolean {
  const name = binding.key ?? binding.code?.replace(/^(Key|Digit)/, '') ?? '';
  const key = name.toLowerCase();
  if (/^(tab|insert|capslock|f5|f6|f11|f12)$/.test(key)) return true;
  const command = binding.ctrlKey || binding.metaKey;
  // Control with Alt is how screen readers and AltGr are typed.
  if (command && binding.altKey) return true;
  if (binding.altKey) return /^(arrowleft|arrowright|f4)$/.test(key);
  return !!command && /^([wtnqrlpsfhjdo0+=-])$/.test(key);
}

/** What makes two bindings the same key. */
export function getCombo(binding: Partial<WarGeoKeyBinding>): string {
  const held = [
    binding.ctrlKey && 'ctrl',
    binding.metaKey && 'meta',
    binding.altKey && 'alt',
    binding.shiftKey && 'shift',
  ].filter(Boolean);
  const key = binding.code
    ? `code:${binding.code}`
    : `key:${binding.key?.length === 1 ? binding.key.toLowerCase() : binding.key}`;
  return [...held, key].join('+');
}

/** True for a shortcut of one character, which WCAG 2.1.4 lets the user drop. */
export function isSingleKey(binding: WarGeoKeyBinding): boolean {
  if (binding.ctrlKey || binding.metaKey || binding.altKey) return false;
  if (binding.code) return /^(Key|Digit)/.test(binding.code);
  return binding.key?.length === 1 && binding.key !== ' ';
}

export interface GeoBindingConflict {
  reason: 'reserved' | 'duplicate';
  binding: WarGeoKeyBinding;
  /** The action the key had before. */
  previous?: string;
}

/** The preset with the changes of the application, and what was in the way. */
export function resolveBindings(options: WarGeoKeyboardOptions): {
  bindings: WarGeoKeyBinding[];
  conflicts: GeoBindingConflict[];
} {
  const own = new Map<string, WarGeoKeyBinding>();
  const conflicts: GeoBindingConflict[] = [];
  const preset = PRESETS[options.preset ?? 'default'] ?? COMMON;
  for (const binding of preset) own.set(getCombo(binding), binding);
  // Taken from the preset first: a key added again afterwards stays.
  for (const gone of options.removed ?? []) {
    const combo = gone.key || gone.code ? getCombo(gone) : '';
    for (const [key, binding] of own)
      if (combo ? key === combo : binding.action === gone.action)
        own.delete(key);
  }
  for (const binding of options.bindings ?? []) {
    if (isReserved(binding)) {
      conflicts.push({ reason: 'reserved', binding });
      continue;
    }
    const combo = getCombo(binding);
    const before = own.get(combo);
    if (before && before.action !== binding.action)
      conflicts.push({ reason: 'duplicate', binding, previous: before.action });
    own.set(combo, binding);
  }
  const bindings = [...own.values()].filter(
    (binding) => options.singleKeys !== false || !isSingleKey(binding),
  );
  return { bindings, conflicts };
}

/** The binding a key press is for; a physical key wins over a character. */
export function getMatch(
  bindings: readonly WarGeoKeyBinding[],
  event: KeyboardEvent,
): WarGeoKeyBinding | undefined {
  const isHeld = (binding: WarGeoKeyBinding) =>
    !!binding.ctrlKey === event.ctrlKey &&
    !!binding.metaKey === event.metaKey &&
    !!binding.altKey === event.altKey &&
    (binding.shiftKey === undefined
      ? !!binding.code || event.key.length === 1 || !event.shiftKey
      : binding.shiftKey === event.shiftKey);
  const held = bindings.filter(isHeld);
  return (
    held.find((binding) => binding.code === event.code && !!binding.code) ??
    held.find((binding) =>
      binding.code
        ? false
        : binding.key!.length === 1
          ? binding.key!.toLowerCase() === event.key.toLowerCase()
          : binding.key === event.key,
    )
  );
}

/** How a binding is written for people. */
export function formatKeys(binding: WarGeoKeyBinding): string {
  const raw = binding.code?.replace(/^(Key|Digit)/, '') ?? binding.key!;
  const names: Record<string, string> = {
    ' ': 'Space',
    ArrowLeft: '←',
    ArrowRight: '→',
    ArrowUp: '↑',
    ArrowDown: '↓',
  };
  return [
    binding.ctrlKey && 'Ctrl',
    binding.metaKey && 'Meta',
    binding.altKey && 'Alt',
    binding.shiftKey && 'Shift',
    names[raw] ?? (raw.length === 1 ? raw.toUpperCase() : raw),
  ]
    .filter(Boolean)
    .join('+');
}
