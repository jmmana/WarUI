/** `setFocus()` and which invalid field a failed submit goes to. */
import { devWarn } from '../../base/dev-warn.js';
import { findInnerControl } from '../../find-inner-control.js';
import type { FormController } from './form-controller.js';
import type { WarFormFocusOptions } from './form-option-types.js';
import { parseCanonicalPath } from './form-path.js';
import { handleReveal, isOpenable, SECTIONS } from './form-sections.js';

/** The `input` types whose text can be selected. */
const TEXT = /^(text|search|url|tel|email|password|number)$/;

/** The element of a path that takes focus: the bound one, else its field. */
function getFocusElement(
  form: FormController,
  path: string,
): HTMLElement | undefined {
  const bound = form.refs.get(path) as HTMLElement | undefined;
  if (bound) return bound;
  const group = form.groups.find((other) => other.path === path);
  return (
    group?.elements.find((element) => !element.matches(':disabled')) ??
    group?.elements[0]
  );
}

/** Focus inside open shadow roots too. */
export function getActiveElement(document: Document): Element | null {
  let active = document.activeElement;
  while (active?.shadowRoot?.activeElement)
    active = active.shadowRoot.activeElement;
  return active;
}

/**
 * Focuses the field of a path, its section opened first; warns when it has
 * nothing to focus.
 */
export function setFocus(
  form: FormController,
  name: string,
  options: WarFormFocusOptions = {},
): void | Promise<void> {
  const path = parseCanonicalPath(name);
  const element = path ? getFocusElement(form, path) : undefined;
  const opening = element && handleReveal(form, element);
  if (opening)
    return opening.then(() => setElementFocus(form, name, element, options));
  setElementFocus(form, name, element, options);
}

function setElementFocus(
  form: FormController,
  name: string,
  element: HTMLElement | undefined,
  { select }: WarFormFocusOptions,
): void {
  if (element) {
    const inner = element.localName.includes('-')
      ? (findInnerControl(element) ?? element)
      : element;
    // The scroll is ours when the page says how.
    const { scrollBehavior, scrollOffset } = form.host;
    const quiet = scrollBehavior !== undefined || scrollOffset !== undefined;
    inner.focus({ preventScroll: quiet });
    if (!element.ownerDocument.activeElement?.contains(element))
      if (getActiveElement(element.ownerDocument) !== inner)
        element.focus({ preventScroll: quiet });
  }
  const active = element && getActiveElement(element.ownerDocument);
  if (!element || !active || !isWithin(element, active)) {
    devWarn('war-form', `"${name}" has nothing to focus.`);
    return;
  }
  setScroll(form, element);
  if (select && active.tagName === 'INPUT') {
    const input = active as HTMLInputElement;
    if (TEXT.test(input.type)) input.select();
  } else if (select && active.tagName === 'TEXTAREA')
    (active as HTMLTextAreaElement).select();
}

/** Scrolls as the page asked; a reader who wants less motion gets none. */
function setScroll(form: FormController, element: HTMLElement): void {
  const { scrollBehavior, scrollOffset } = form.host;
  if (scrollBehavior === 'none') return;
  const view = element.ownerDocument.defaultView;
  const isCalm = view?.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  const behavior = isCalm ? 'instant' : scrollBehavior;
  if (scrollOffset !== undefined)
    element.style.scrollMarginBlockStart = `${scrollOffset}px`;
  element.scrollIntoView?.({
    block: scrollOffset === undefined ? 'nearest' : 'start',
    ...(behavior && { behavior }),
  });
}

/** True when `node` is `host` or inside it, through shadow roots. */
function isWithin(host: Node, node: Node | null): boolean {
  for (let at = node; at; at = (at.getRootNode() as ShadowRoot).host ?? null) {
    if (host === at || host.contains(at)) return true;
  }
  return false;
}

/**
 * False for what is disabled, inert or not drawn; with `form`, a section that
 * can be opened does not count.
 */
function isReachable(element: Element, form?: FormController): boolean {
  if (element.matches(':disabled, [inert] *')) return false;
  const view = element.ownerDocument.defaultView;
  for (let at: Element | null = element; at; at = at.parentElement) {
    if (form && at.matches(SECTIONS) && isOpenable(form, at as HTMLElement))
      continue;
    if (at.hasAttribute('hidden')) return false;
    const style = view?.getComputedStyle(at);
    if (style?.display === 'none') return false;
  }
  return true;
}

/** The first invalid path, by the page's order or by the order of registration. */
export function getFirstInvalid(
  form: FormController,
  paths: readonly string[],
): string | undefined {
  const found = paths.filter((path) => {
    const element = getFocusElement(form, path);
    // What cannot take the focus gives way to the next.
    return element && isReachable(element, form);
  });
  if (form.host.focusOrder === 'registration') {
    const order = [...form.values.defaults.keys()];
    return found.sort((a, b) => order.indexOf(a) - order.indexOf(b))[0];
  }
  return found.sort((a, b) =>
    getFocusElement(form, a)!.compareDocumentPosition(
      getFocusElement(form, b)!,
    ) & Node.DOCUMENT_POSITION_FOLLOWING
      ? -1
      : 1,
  )[0];
}

/**
 * Focuses the first invalid field that can be shown; a field still hidden once
 * its section was asked to open gives way to the next, the last to `fallback`.
 */
export function setInvalidFocus(
  form: FormController,
  paths: readonly string[],
  fallback: () => void,
): void {
  const path = getFirstInvalid(form, paths);
  if (path === undefined) return fallback();
  const element = getFocusElement(form, path)!;
  const focus = () => {
    if (!isReachable(element)) {
      const rest = paths.filter((other) => other !== path);
      return setInvalidFocus(form, rest, fallback);
    }
    // A field bound by a controller has no line of its own: mark it here.
    form.refs.get(path)?.setAttribute('aria-invalid', 'true');
    setElementFocus(form, path, element, {});
  };
  const opening = handleReveal(form, element);
  if (opening) void opening.then(focus);
  else focus();
}
