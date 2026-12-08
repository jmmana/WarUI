import './warui.mjs';

const subscriptions = new WeakMap();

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
}

export function setProperties(element, properties) {
  const apply = () => {
    if (!subscriptions.has(element)) return;
    for (const [name, value] of Object.entries(properties)) {
      if (value !== null) element[name] = value;
    }
  };

  if (customElements.get(element.localName)) apply();
  else void customElements.whenDefined(element.localName).then(apply);
}
