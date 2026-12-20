import { type ParsedShortcut, MODIFIER_NAMES } from './copy-fallback-modes.js';

const KEY_ALIASES: Readonly<Record<string, string>> = {
  esc: 'escape',
  space: ' ',
  spacebar: ' ',
  return: 'enter',
  plus: '+',
};


/** Parses a shortcut string such as `'Mod+Shift+C'` or `'Alt+KeyC'`. Returns null if invalid. */
export function parseShortcut(spec: string): ParsedShortcut | null {
  if (typeof spec !== 'string') return null;
  const trimmed = spec.trim();
  if (!trimmed) return null;
  const parts = trimmed
    .split('+')
    .map((part) => part.trim())
    .filter(Boolean);
  if (parts.length === 0) return null;
  let isMod = false;
  let isCtrl = false;
  let isMeta = false;
  let isAlt = false;
  let isShift = false;
  let keyPart: string | undefined;

  for (const raw of parts) {
    const lower = raw.toLowerCase();
    if (lower === 'mod') isMod = true;
    else if (lower === 'ctrl' || lower === 'control') isCtrl = true;
    else if (lower === 'meta' || lower === 'cmd' || lower === 'command')
      isMeta = true;
    else if (lower === 'alt' || lower === 'option') isAlt = true;
    else if (lower === 'shift') isShift = true;
    else if (keyPart !== undefined)
      return null; // more than one non-modifier key
    else keyPart = raw;
  }

  return createParsedShortcut({ mod: isMod, ctrl: isCtrl, meta: isMeta, alt: isAlt, shift: isShift }, keyPart);
}


/** Builds the parsed shortcut from its modifier flags and the key part. */
function createParsedShortcut(
  flags: { mod: boolean; ctrl: boolean; meta: boolean; alt: boolean; shift: boolean },
  keyPart: string | undefined,
): ParsedShortcut | null {
  if (!keyPart) return null;
  const lowerKey = keyPart.toLowerCase();
  if (MODIFIER_NAMES.has(lowerKey)) return null;

  // Support explicit physical codes like `KeyC` or `Digit1`
  if (/^Key[A-Z]$/i.test(keyPart)) {
    const letter = keyPart.slice(3).toLowerCase();
    return {
      ...flags,
      key: letter,
      code: `Key${letter.toUpperCase()}`,
    };
  }
  if (/^Digit[0-9]$/i.test(keyPart)) {
    const digit = keyPart.slice(5);
    return { ...flags, key: digit, code: `Digit${digit}` };
  }

  const normalized = KEY_ALIASES[lowerKey] ?? lowerKey;
  const code = /^[a-z]$/.test(normalized)
    ? `Key${normalized.toUpperCase()}`
    : /^[0-9]$/.test(normalized)
      ? `Digit${normalized}`
      : undefined;

  return { ...flags, key: normalized, code };
}


/** Formats a parsed shortcut for the `aria-keyshortcuts` attribute. */
export function formatAriaShortcut(
  parsed: ParsedShortcut,
  isMac = false,
): string {
  const parts: string[] = [];
  if (parsed.ctrl || (parsed.mod && !isMac)) parts.push('Control');
  if (parsed.meta || (parsed.mod && isMac)) parts.push('Meta');
  if (parsed.alt) parts.push('Alt');
  if (parsed.shift) parts.push('Shift');
  const displayKey =
    parsed.key === ' '
      ? 'Space'
      : parsed.key.length === 1
        ? parsed.key.toUpperCase()
        : parsed.key[0]!.toUpperCase() + parsed.key.slice(1);
  parts.push(displayKey);
  return parts.join('+');
}


const NON_TEXT_INPUT_TYPES = new Set([
  'button',
  'checkbox',
  'color',
  'file',
  'hidden',
  'image',
  'radio',
  'range',
  'reset',
  'submit',
]);


const TYPING_ROLES = new Set([
  'textbox',
  'searchbox',
  'combobox',
  'spinbutton',
]);


/** True when a keyboard event originated inside a text-entry control (Shadow DOM safe). */
export function isTypingTarget(event: Event): boolean {
  const path =
    typeof event.composedPath === 'function'
      ? event.composedPath()
      : event.target
        ? [event.target]
        : [];
  for (const node of path) {
    if (!(node instanceof Element)) continue;
    const tag = node.localName.toLowerCase();
    if (tag === 'textarea' || tag === 'select') return true;
    if (tag === 'input') {
      const type = (
        (node as HTMLInputElement).type ||
        node.getAttribute('type') ||
        'text'
      ).toLowerCase();
      if (!NON_TEXT_INPUT_TYPES.has(type)) return true;
    }
    const editable = node.getAttribute('contenteditable');
    if (
      editable === '' ||
      editable === 'true' ||
      editable === 'plaintext-only' ||
      (node as HTMLElement).isContentEditable
    ) {
      return true;
    }
    const role = (node.getAttribute('role') ?? '').toLowerCase();
    if (TYPING_ROLES.has(role)) return true;
  }
  return false;
}


/**
 * Matches a KeyboardEvent against a ParsedShortcut.
 * Ignores IME composition, handles international layouts / macOS Option via `event.code`.
 */
export function getMatchesShortcut(
  event: KeyboardEvent,
  parsed: ParsedShortcut,
  isMac = false,
): boolean {
  // Ignore IME composition events
  if (
    event.isComposing ||
    event.key === 'Process' ||
    event.keyCode === 229 ||
    event.repeat
  ) {
    return false;
  }
  const wantCtrl = parsed.ctrl || (parsed.mod && !isMac);
  const wantMeta = parsed.meta || (parsed.mod && isMac);
  if (
    event.ctrlKey !== wantCtrl ||
    event.metaKey !== wantMeta ||
    event.altKey !== parsed.alt ||
    event.shiftKey !== parsed.shift
  ) {
    return false;
  }
  const eventKey = (event.key ?? '').toLowerCase();
  if (eventKey === parsed.key) return true;
  // Physical key fallback for international layouts / macOS Option symbols
  if (parsed.code && event.code === parsed.code) return true;
  return false;
}
