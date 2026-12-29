/**
 * Right-to-left layout: the direction taken from the locale or from the
 * ancestors of `dir="auto"`, the direction observer, the isolation of the
 * typed value and the mirroring of replacement arrows.
 * Roadmap IDs: DATE-A14-F02, F03, F04, F11, F17.
 */
import type { ReactiveController } from 'lit';
import { devWarn } from '../../../base/dev-warn.js';
import type { DateTimePickerHost } from '../date-time-picker-host.js';
import { getFormatLocale } from '../date-time-picker-locale.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

type Direction = 'ltr' | 'rtl';

/** Scripts written from right to left. */
const RTL_SCRIPTS = new Set(['Adlm', 'Arab', 'Aran', 'Hebr', 'Mand', 'Mend', 'Nkoo', 'Rohg', 'Samr', 'Syrc', 'Thaa', 'Yezi']);

/** What one picker last applied, so only its own values are taken back. */
interface Applied {
  last: Direction;
  styled: boolean;
  observed: Node[];
}
const applied = new WeakMap<DateTimePickerHost, Applied>();
const warned = new Set<string>();

const getElement = (host: DateTimePickerHost) => host as unknown as HTMLElement;

/** Returns the direction of the script of a locale; undefined for a malformed tag. */
export function getLocaleDirection(tag: string | undefined): Direction | undefined {
  if (!tag) return undefined;
  let script: string | undefined;
  try {
    script = new Intl.Locale(tag).maximize().script;
  } catch {
    return undefined;
  }
  if (!script && !warned.has(tag)) {
    warned.add(tag);
    devWarn('war-date-time-picker', `the script of locale "${tag}" is not known; it is laid out left to right`);
  }
  return script && RTL_SCRIPTS.has(script) ? 'rtl' : 'ltr';
}

/** Returns the parent of a node, stepping out of shadow roots and into slots. */
function getParentNode(node: Node): Node | null {
  return (node as Element).assignedSlot ?? node.parentNode ?? (node as ShadowRoot).host ?? null;
}

/** Returns the direction the surroundings of the picker have. */
function getSurroundingDirection(host: DateTimePickerHost): Direction {
  let node = getParentNode(getElement(host));
  while (node && node.nodeType !== Node.ELEMENT_NODE) node = getParentNode(node);
  const view = getElement(host).ownerDocument.defaultView;
  return node && view?.getComputedStyle(node as Element).direction === 'rtl' ? 'rtl' : 'ltr';
}

/**
 * Returns the direction the picker has to force: an explicit `dir` first, then
 * the locale, then the surroundings of `dir="auto"`; undefined leaves it to CSS.
 */
export function resolveDirection(host: DateTimePickerHost): Direction | undefined {
  const own = getElement(host).getAttribute('dir');
  if (own === 'rtl' || own === 'ltr') return own;
  if (host.directionSource === 'locale')
    return getLocaleDirection(getFormatLocale(host)) ?? getSurroundingDirection(host);
  return own === 'auto' ? getSurroundingDirection(host) : undefined;
}

/** What this module wrote on a part, and what was there before. */
const written = new WeakMap<Element, Record<string, { value: string; previous: string | null }>>();
/** The inputs this module styled. */
const isolatedInputs = new WeakSet<HTMLInputElement>();

/** Writes an attribute of a part, or takes back the one written before; others stay. */
function setPartAttribute(part: Element, name: string, value: string | undefined): void {
  const record = written.get(part) ?? {};
  const before = record[name];
  const current = part.getAttribute(name);
  const ours = before !== undefined && before.value === current;
  if (value !== undefined) {
    record[name] = { value, previous: ours ? before.previous : current };
    written.set(part, record);
    part.setAttribute(name, value);
    return;
  }
  delete record[name];
  if (!ours) return;
  if (before.previous === null) part.removeAttribute(name);
  else part.setAttribute(name, before.previous);
}

/** Writes `dir` and `lang` on the panel and field wrappers while the picker follows the direction. */
function setPartDirection(host: DateTimePickerHost, direction: Direction): void {
  const locale = host.directionSource === 'locale' || !!host.observeDirection;
  const lang = locale ? getFormatLocale(host) : undefined;
  for (const part of host.renderRoot.querySelectorAll('[part=base], [part=popup]')) {
    setPartAttribute(part, 'dir', locale ? direction : undefined);
    setPartAttribute(part, 'lang', lang);
  }
}

/** Tells whether the typed value is isolated in the current direction. */
function isIsolated(host: DateTimePickerHost, input: HTMLInputElement, direction: Direction): boolean {
  const mode = host.bidiIsolation;
  if (mode === true || mode === 'on') return true;
  return mode === 'auto' && direction === 'rtl' && !/\p{L}/u.test(input.value || input.placeholder);
}

/** The inputs whose isolate characters come off while they are edited. */
const watched = new WeakSet<HTMLInputElement>();

/** Puts U+2068 and U+2069 around the text of a field that only shows it, with `bidiIsolation="unicode"`. */
function setUnicodeIsolates(host: DateTimePickerHost, input: HTMLInputElement): void {
  if (!watched.has(input)) {
    watched.add(input);
    input.addEventListener('focus', () => (input.value = input.value.replace(/[\u2068\u2069]/g, '')));
    input.addEventListener('blur', () => host.requestUpdate());
  }
  const text = input.value.replace(/[\u2068\u2069]/g, '');
  const isShown = host.bidiIsolation === 'unicode' && input.getRootNode() instanceof ShadowRoot
    && (input.getRootNode() as ShadowRoot).activeElement !== input;
  const next = isShown && text ? `\u2068${text}\u2069` : text;
  if (next !== input.value) input.value = next;
}

/** Isolates the typed value; a numeric one keeps left-to-right order in a right-to-left field. */
function setInputIsolation(host: DateTimePickerHost, direction: Direction): void {
  for (const input of host.renderRoot.querySelectorAll<HTMLInputElement>('input[part~=input]')) {
    if (host.bidiIsolation === undefined && !isolatedInputs.has(input)) continue;
    isolatedInputs.add(input);
    setUnicodeIsolates(host, input);
    const isolated = isIsolated(host, input, direction);
    const numeric = !/\p{L}/u.test(input.value || input.placeholder);
    const ordered = isolated && numeric && direction === 'rtl' && !host.inputDir;
    input.style.unicodeBidi = isolated ? 'isolate' : '';
    input.style.direction = ordered ? 'ltr' : '';
    input.style.textAlign = ordered ? 'right' : '';
  }
}

/** The navigation buttons this module turned. */
const mirrored = new WeakSet<HTMLElement>();

/** Mirrors a replacement arrow in right-to-left, unless the font already does or `iconMirror` says otherwise. */
function setArrowMirroring(host: DateTimePickerHost, direction: Direction): void {
  for (const way of ['previous', 'next'] as const) {
    const button = host.renderRoot.querySelector<HTMLElement>(`[part=${way}]`);
    const icon = host.icons?.[way];
    const mode = host.iconMirror?.[way] ?? 'auto';
    if (!button || (icon === undefined && !host.iconMirror && !mirrored.has(button))) continue;
    mirrored.add(button);
    const turned = mode === 'always' || (mode === 'auto' && direction === 'rtl' && icon !== undefined && !/\p{Bidi_Mirrored}/u.test(icon));
    button.style.transform = turned ? 'scaleX(-1)' : '';
    button.style.direction = mode === 'never' ? 'ltr' : '';
    button.style.unicodeBidi = mode === 'never' ? 'isolate' : '';
  }
}

/** Applies a changed direction and reports it once. */
function applyDirection(host: DateTimePickerHost): void {
  const state = applied.get(host)!;
  const forced = resolveDirection(host);
  const own = getElement(host).getAttribute('dir');
  const style = getElement(host).style;
  if (forced && own !== 'rtl' && own !== 'ltr') {
    style.direction = forced;
    state.styled = true;
  } else if (state.styled) {
    style.direction = '';
    state.styled = false;
  }
  const direction = host.getResolvedDirection();
  setPartDirection(host, direction);
  setInputIsolation(host, direction);
  setArrowMirroring(host, direction);
  if (direction === state.last) return;
  const previous = state.last;
  state.last = direction;
  if (host.observeDirection) host.emit('direction-change', { direction, previous });
  host.requestUpdate();
  void host.updateComplete.then(() => host.reposition());
}

/** Watches `dir` on every ancestor, through shadow roots; again after a move. */
function handleAncestorWatch(host: DateTimePickerHost): void {
  const state = applied.get(host)!;
  const chain: Node[] = [];
  for (let node: Node | null = getElement(host); node; node = getParentNode(node))
    if (node.nodeType === Node.ELEMENT_NODE) chain.push(node);
  if (host.dirObserver && chain.length === state.observed.length && chain.every((n, i) => n === state.observed[i])) return;
  host.dirObserver?.disconnect();
  host.dirObserver = new MutationObserver(() => applyDirection(host));
  for (const node of chain) host.dirObserver.observe(node, { attributes: true, attributeFilter: ['dir', 'lang'] });
  state.observed = chain;
}

/** Whether this picker asked for anything this module does; another one may have loaded it. */
function isConcerned(host: DateTimePickerHost): boolean {
  if (applied.has(host) || host.directionSource === 'locale' || host.observeDirection) return true;
  if (host.bidiIsolation !== undefined || host.iconMirror || host.icons?.previous || host.icons?.next) return true;
  return getElement(host).getAttribute('dir') === 'auto';
}

/** Keeps the layout, the observer and the input in step after each update. */
export function syncDirection(host: DateTimePickerHost): void {
  if (!isConcerned(host)) return;
  if (!applied.has(host))
    // The direction on screen before this module, so the first change is told.
    applied.set(host, { last: host.getResolvedDirection(), styled: false, observed: [] });
  const watches = host.observeDirection || host.directionSource === 'locale' || getElement(host).getAttribute('dir') === 'auto';
  if (watches) handleAncestorWatch(host);
  else {
    host.dirObserver?.disconnect();
    host.dirObserver = undefined;
  }
  applyDirection(host);
}

/** Draws again when a picker is put back, so it resolves in its new place. */
export function createController(host: WarDateTimePicker): ReactiveController {
  return {
    hostConnected(): void {
      host.requestUpdate();
    },
  };
}
