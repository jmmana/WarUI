import './warui.mjs';

// Spanish texts load only when a Spanish page, culture or locale shows up, so
// English apps never download them.
let spanish;
function wantLocale(value) {
  if (!spanish && typeof value === 'string' && /^es(?![a-z])/i.test(value))
    spanish = import('./warui-locale-es.mjs');
}
wantLocale(document.documentElement.lang || navigator.language);
new MutationObserver((records) => {
  for (const record of records)
    wantLocale(record.target.getAttribute(record.attributeName));
}).observe(document.documentElement, {
  attributes: true,
  subtree: true,
  attributeFilter: ['lang', 'locale'],
});

const subscriptions = new WeakMap();
const assigned = new WeakMap();
const watchers = new WeakMap();

export function attach(element, receiver, events, models = {}) {
  unsubscribe(element);
  const bindings = [
    ...Object.entries(events).map((entry) => [...entry, false]),
    ...Object.entries(models).map((entry) => [...entry, true]),
  ];
  const listeners = bindings.map(([name, method, model]) => {
    const listener = (event) => {
      // A two-way binding ignores nested elements and cancelled changes.
      if (model && (event.target !== element || event.defaultPrevented)) return;
      void receiver.invokeMethodAsync(method, event.detail).catch((error) => {
        if (subscriptions.get(element) === listeners) console.error(error);
      });
    };
    element.addEventListener(name, listener);
    return [name, listener];
  });
  subscriptions.set(element, listeners);
}

function unsubscribe(element) {
  for (const [name, listener] of subscriptions.get(element) ?? []) {
    element.removeEventListener(name, listener);
  }
  subscriptions.delete(element);
  assigned.delete(element);
}

export function detach(element) {
  unsubscribe(element);
  watchers.get(element)?.stop();
  watchers.delete(element);
}

export function setProperties(element, properties) {
  const apply = () => {
    if (!subscriptions.has(element)) return;
    const last = assigned.get(element) ?? {};
    assigned.set(element, last);
    for (const [name, value] of Object.entries(properties)) {
      if (value === null) continue;
      // Every render sends fresh copies of arrays and objects: assigning an
      // unchanged one would reset what the user did in the element.
      if (typeof value === 'object') {
        const json = JSON.stringify(value);
        if (last[name] === json) continue;
        last[name] = json;
      }
      if (name === 'locale') wantLocale(value);
      element[name] = value;
    }
    watchers.get(element)?.check();
  };

  if (customElements.get(element.localName)) apply();
  else void customElements.whenDefined(element.localName).then(apply);
}

/** The element's own message while it is invalid, else an empty string. */
function getElementError(element) {
  const source = element.validity ? element : element.internals;
  if (!source?.validity || source.willValidate === false) return '';
  if (element.matches(':disabled') || source.validity.valid) return '';
  return source.validationMessage || 'invalid';
}

/**
 * Reports the element's validity to `receiver.Report(message, pending)` each
 * time it changes. Only forms with a WarElementValidator ask for it.
 */
export function watchValidity(element, receiver) {
  const events = ['war-change', 'war-validationend', 'war-invalid'];
  const pendingNames = ['data-pending', 'data-validating'];
  let sent;
  let observer;
  const check = async () => {
    await element.updateComplete;
    if (watchers.get(element) !== watcher || !observer) return;
    const pending = pendingNames.some((name) => element.hasAttribute(name));
    const message = pending ? '' : getElementError(element);
    const state = JSON.stringify([message, pending]);
    if (state === sent) return;
    sent = state;
    await receiver.invokeMethodAsync('Report', message, pending).catch((error) => {
      if (watchers.get(element) === watcher) console.error(error);
    });
  };
  const watcher = {
    check: () => void check(),
    stop: () => {
      observer?.disconnect();
      for (const name of events) element.removeEventListener(name, watcher.check);
    },
  };
  watchers.get(element)?.stop();
  watchers.set(element, watcher);
  const start = () => {
    if (watchers.get(element) !== watcher) return;
    observer = new MutationObserver(watcher.check);
    observer.observe(element, {
      attributeFilter: [...pendingNames, 'data-invalid', 'disabled', 'required'],
    });
    for (const name of events) element.addEventListener(name, watcher.check);
    watcher.check();
  };
  if (customElements.get(element.localName)) start();
  else void customElements.whenDefined(element.localName).then(start);
}

/**
 * Shows a form field's state on the element: its classes (those of other code
 * stay) and, on the inner input, `aria-invalid` and the message that describes it.
 */
export async function setFieldState(element, previous, classes, isInvalid, messageId) {
  element.classList.remove(...previous);
  element.classList.add(...classes);
  await customElements.whenDefined(element.localName);
  await element.updateComplete;
  const input = element.shadowRoot?.querySelector('[part~="input"]');
  if (!input) return;
  const message = isInvalid ? element.ownerDocument.getElementById(messageId) : null;
  if (message) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
  // A reference, not an id: the message is outside the element's shadow tree.
  if ('ariaDescribedByElements' in input)
    input.ariaDescribedByElements = message ? [message] : null;
  else if (message)
    input.setAttribute('aria-description', message.textContent.trim());
  else input.removeAttribute('aria-description');
}

/** Calls a public method of the element, once it is defined. */
export function call(element, method, args = []) {
  const run = () => element[method](...args);
  if (customElements.get(element.localName)) return run();
  return customElements.whenDefined(element.localName).then(run);
}
