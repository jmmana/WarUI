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

export function attach(element, receiver, events, models = {}) {
  detach(element);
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

export function detach(element) {
  for (const [name, listener] of subscriptions.get(element) ?? []) {
    element.removeEventListener(name, listener);
  }
  subscriptions.delete(element);
  assigned.delete(element);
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
  };

  if (customElements.get(element.localName)) apply();
  else void customElements.whenDefined(element.localName).then(apply);
}

/** Calls a public method of the element, once it is defined. */
export function call(element, method, args = []) {
  const run = () => element[method](...args);
  if (customElements.get(element.localName)) return run();
  return customElements.whenDefined(element.localName).then(run);
}
