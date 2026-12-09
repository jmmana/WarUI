/**
 * Shared building blocks for component `*TestKit` objects (compare
 * `warTabsTestUtils`). A kit takes an element you created, drives it through
 * its public surface and never reads private markup in the tests themselves.
 *
 * Test-only; see packages/components/TESTING.md for the pattern.
 */

export interface UpdatingElement extends HTMLElement {
  updateComplete: Promise<unknown>;
}

/** Waits for the element (and one extra microtask turn) to finish updating. */
export async function settle<T extends UpdatingElement>(el: T): Promise<T> {
  await el.updateComplete;
  await Promise.resolve();
  await el.updateComplete;
  return el;
}

/** Creates, appends and settles an element; `dispose` removes it again. */
export async function mountElement<T extends UpdatingElement>(
  tag: string,
  setup: Partial<Record<string, unknown>> & {
    attributes?: Record<string, string>;
  } = {},
): Promise<{ element: T; dispose(): void }> {
  const { attributes, ...properties } = setup;
  const element = document.createElement(tag) as T;
  for (const [name, value] of Object.entries(attributes ?? {}))
    element.setAttribute(name, value);
  Object.assign(element, properties);
  document.body.append(element);
  await settle(element);
  return { element, dispose: () => element.remove() };
}

/** Finds a node in the shadow root, throwing a readable error when absent. */
export function part<E extends Element = HTMLElement>(
  el: HTMLElement,
  selector: string,
): E {
  const node = el.shadowRoot?.querySelector<E>(selector);
  if (!node) throw new Error(`<${el.localName}> has no ${selector}`);
  return node;
}

/** All matches in the shadow root. */
export function parts<E extends Element = HTMLElement>(
  el: HTMLElement,
  selector: string,
): E[] {
  return Array.from(el.shadowRoot?.querySelectorAll<E>(selector) ?? []);
}

/** Records the events an element dispatches; `stop` detaches the listeners. */
export function recordEvents(el: HTMLElement, names: string[]) {
  const events: Array<{ type: string; detail: unknown }> = [];
  const listener = (event: Event) =>
    events.push({ type: event.type, detail: (event as CustomEvent).detail });
  for (const name of names) el.addEventListener(name, listener);
  return {
    events,
    stop: () => names.forEach((n) => el.removeEventListener(n, listener)),
  };
}

type Action<T> = (el: T, ...args: never[]) => unknown;

/**
 * Wraps plain actions so each one awaits `updateComplete` afterwards and
 * resolves with the element, which keeps kit calls to `await kit.click(el)`.
 */
export function defineTestKit<
  T extends UpdatingElement,
  A extends Record<string, Action<T>>,
>(
  actions: A,
): {
  [K in keyof A]: A[K] extends (el: T, ...args: infer P) => unknown
    ? (el: T, ...args: P) => Promise<T>
    : never;
} {
  const kit: Record<string, unknown> = {};
  for (const [name, action] of Object.entries(actions))
    kit[name] = async (el: T, ...args: never[]) => {
      await el.updateComplete;
      await (action as (el: T, ...a: never[]) => unknown)(el, ...args);
      return settle(el);
    };
  return kit as never;
}
