import { createElement as h, useState, type ComponentType } from 'react';
import { createRequire } from 'node:module';
import { afterEach } from 'vitest';
import { runTypedCases, type Answer, type TypedField } from '../../components/src/test-support/typed-fields.js';

// react-dom is only a dependency of the sample app; it shares this react instance.
const sampleRequire = createRequire(new URL('../../../apps/samples/package.json', import.meta.url).pathname);
type Root = { render(node: unknown): void; unmount(): void };
const { createRoot } = sampleRequire('react-dom/client') as { createRoot: (at: Element) => Root };

let root: Root | undefined;
afterEach(() => {
  root?.unmount();
  root = undefined;
  document.body.replaceChildren();
});

async function mount(field: TypedField, answer: Answer) {
  await import(/* @vite-ignore */ `../../components/src/components/${field.module}.js`);
  const wrapper = (await import(/* @vite-ignore */ `./generated/${field.name}.js`)) as Record<string, ComponentType<object>>;
  let model = 'ab';
  function App() {
    const [value, set] = useState('ab');
    model = value;
    // Some wrappers hand over the text, others the event.
    const read = (given: unknown) => {
      const next = typeof given === 'string' ? given : (given as CustomEvent<{ value: string }>).detail.value;
      if (answer === 'accept') set(next);
      if (answer === 'upper') set(next.toUpperCase());
      if (answer === 'late') setTimeout(() => set(next), 30);
    };
    const callback = field.name === 'WarTextBox' || field.name === 'WarMaskedInput' ? 'onValueChange' : 'onChange';
    return h(wrapper[field.name]!, { label: field.name, value, [field.name === 'WarTextArea' ? 'onValueChange' : callback]: read });
  }
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(h(App));
  await new Promise((done) => setTimeout(done, 30));
  return { host: document.querySelector<HTMLElement>(field.tag)!, model: () => model };
}

runTypedCases(mount);
