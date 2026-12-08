/**
 * Server rendering entry point. Import it before rendering WarUI elements with
 * `@lit-labs/ssr`: it fills in the few DOM members the Lit server shim leaves
 * out, with the answers an element that is not yet in a document would give.
 * It does nothing in a browser.
 */
import { isServer, ReactiveElement } from 'lit';

const none = () => null;
const empty = () => [] as never[];

const ownerDocument = {
  defaultView: undefined,
  activeElement: null,
  body: null,
  documentElement: {
    lang: '',
    dir: '',
    getAttribute: none,
    hasAttribute: () => false,
    closest: none,
  },
  getElementById: none,
  querySelector: none,
  querySelectorAll: empty,
  addEventListener() {},
  removeEventListener() {},
};

function install(prototype: object): void {
  const members: Record<string, PropertyDescriptor> = {
    ownerDocument: { get: () => ownerDocument },
    // Only the element's own attributes exist on the server.
    closest: {
      value(this: Element, selector: string) {
        const name = /^\[([\w-]+)\]$/.exec(selector)?.[1];
        return name && this.hasAttribute(name) ? this : null;
      },
    },
    matches: { value: () => false },
    querySelector: { value: none },
    querySelectorAll: { value: empty },
    contains: { value: () => false },
    getRootNode: {
      value(this: object) {
        return this;
      },
    },
    parentElement: { get: none },
    parentNode: { get: none },
    isConnected: { get: () => false },
    children: { get: empty },
    childNodes: { get: empty },
    firstElementChild: { get: none },
    textContent: { get: () => '', set() {} },
    getBoundingClientRect: {
      value: () => ({
        x: 0,
        y: 0,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        width: 0,
        height: 0,
      }),
    },
  };
  for (const [name, descriptor] of Object.entries(members))
    if (!(name in prototype))
      Object.defineProperty(prototype, name, {
        configurable: true,
        ...descriptor,
      });
}

if (isServer) {
  install(Object.getPrototypeOf(ReactiveElement.prototype));
  // Only used to build selectors, which match nothing on the server.
  (globalThis as { CSS?: unknown }).CSS ??= {
    escape: (value: string) => value,
    supports: () => false,
  };
}

const escape = (text: string) =>
  text.replace(
    /[&<>"]/g,
    (char) => `&#${char.charCodeAt(0).toString()};`,
  );

/**
 * Markup that keeps a text field usable without JavaScript. A shadow root input
 * only joins its form once the element upgrades, so the server adds a native
 * control inside `<noscript>` and hides the element in that case.
 */
export function noScriptTextField(field: {
  tag: string;
  name: string;
  label: string;
  value?: string;
  type?: string;
}): string {
  const name = escape(field.name);
  return (
    `<noscript><style>${escape(field.tag)}[name="${name}"]{display:none}</style>` +
    `<label>${escape(field.label)} <input type="${escape(field.type ?? 'text')}" ` +
    `name="${name}" value="${escape(field.value ?? '')}"></label></noscript>`
  );
}
