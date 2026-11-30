import './warui.mjs';

const subscriptions = new WeakMap();

export function attach(element, receiver, events) {
  detach(element);
  const listeners = Object.entries(events).map(([name, method]) => {
    const listener = (event) => {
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
