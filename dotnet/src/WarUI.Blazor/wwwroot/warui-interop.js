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

// Fields that report every keystroke, with the event that carries what was typed.
const TYPED_EVENTS = {
  'war-code-editor': 'war-input',
  'war-pin-input': 'war-change',
  'war-text-area': 'war-change',
};
// The texts a field has reported that no render has brought back yet.
const reported = new WeakMap();

/** Notes what a field is about to report; two bindings of one event note it once. */
function noteTyped(element, name, event) {
  const value = event.detail?.value;
  if (TYPED_EVENTS[element.localName] !== name || event.target !== element) return;
  if (typeof value !== 'string') return;
  const texts = reported.get(element) ?? [];
  if (texts.at(-1) !== value) reported.set(element, [...texts, value].slice(-100));
}

/**
 * True when a render brings back a text the field itself reported: writing it
 * would take away what was typed since. Any other value is the app's own.
 */
function isLateEcho(element, value) {
  const texts = reported.get(element) ?? [];
  const index = texts.indexOf(value);
  if (index < 0) reported.delete(element);
  else reported.set(element, texts.slice(index + 1));
  return index >= 0;
}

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
      noteTyped(element, name, event);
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
  reported.delete(element);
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
      if (name === 'value' && isLateEcho(element, value)) continue;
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
  describeInput(input, message);
}

// What setFieldState added to each input, and what the element itself says.
const described = new WeakMap();
const ARIA_NAMES = ['aria-describedby', 'aria-invalid'];

/** Keeps the element's own error attributes, so they can be put back. */
function keepOwnAria(state, records) {
  for (const { attributeName, target } of records)
    state.own[attributeName] = target.getAttribute(attributeName);
}

/** Writes the element's own description and invalid state, with the message added. */
function writeAria(input, state) {
  const { own, message, observer } = state;
  for (const name of ARIA_NAMES) {
    if (own[name] === null) input.removeAttribute(name);
    else input.setAttribute(name, own[name]);
  }
  input.removeAttribute('aria-description');
  if (message) {
    input.setAttribute('aria-invalid', 'true');
    const ids = (own['aria-describedby'] ?? '').split(' ').filter(Boolean);
    const linked = ids.flatMap((id) => input.getRootNode().getElementById(id) ?? []);
    // References, not ids: the message is outside the element's shadow tree.
    if ('ariaDescribedByElements' in input)
      input.ariaDescribedByElements = [...linked, message];
    else {
      input.removeAttribute('aria-describedby');
      const texts = [...linked, message].map((item) => item.textContent.trim());
      input.setAttribute('aria-description', texts.join(' '));
    }
  }
  // Only changes made by the element are worth hearing about.
  observer.takeRecords();
}

/** Adds the form's message to the input, or takes back only what was added. */
function describeInput(input, message) {
  let state = described.get(input);
  if (!state) {
    if (!message) return;
    const own = Object.fromEntries(ARIA_NAMES.map((name) => [name, input.getAttribute(name)]));
    state = { own, message: null };
    // The element may show or hide its own error after this call.
    state.observer = new MutationObserver((records) => {
      keepOwnAria(state, records);
      writeAria(input, state);
    });
    state.observer.observe(input, { attributeFilter: ARIA_NAMES });
    described.set(input, state);
  }
  keepOwnAria(state, state.observer.takeRecords());
  state.message = message;
  writeAria(input, state);
  if (message) return;
  state.observer.disconnect();
  described.delete(input);
}

/** Calls a public method of the element, once it is defined. */
export function call(element, method, args = []) {
  const run = () => element[method](...args);
  if (customElements.get(element.localName)) return run();
  return customElements.whenDefined(element.localName).then(run);
}
