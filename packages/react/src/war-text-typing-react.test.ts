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
  await import(/* @vite-ignore */ `@warlockcode/warui/components/${field.module}`);
  const wrapper = (await import(/* @vite-ignore */ `./generated/${field.name}.js`)) as Record<string, ComponentType<object>>;
  let model = 'ab';
  const app: { set: (next: string) => void; tick: () => void } = { set: () => undefined, tick: () => undefined };
  function App() {
    const [value, set] = useState('ab');
    model = value;
    const [turn, setTurn] = useState(0);
    app.set = set;
    app.tick = () => setTurn((last) => last + 1);
    // Some wrappers hand over the text, others the event, whose detail may carry no text.
    const read = (given: unknown) => {
      const event = given as CustomEvent<{ value?: string } | null> & { target: { value: string } };
      const next = typeof given === 'string' ? given : (event.detail?.value ?? event.target.value);
      if (answer === 'accept') set(next);
      if (answer === 'upper') set(next.toUpperCase());
      if (answer === 'late') setTimeout(() => set(next), 30);
    };
    const callback = field.name === 'WarTextBox' || field.name === 'WarMaskedInput' ? 'onValueChange' : 'onChange';
    const Field = wrapper[field.name] as ComponentType<Record<string, unknown>>;
    return h(Field, { label: field.name, value, 'data-turn': turn, [field.name === 'WarTextArea' ? 'onValueChange' : callback]: read });
  }
  root = createRoot(document.body.appendChild(document.createElement('div')));
  root.render(h(App));
  await new Promise((done) => setTimeout(done, 30));
  return { host: document.querySelector<HTMLElement>(field.tag)!, model: () => model, set: (next: string) => app.set(next), tick: () => app.tick() };
}

// Known limit, as in 2.0.0: every render writes `value` again, over what is being typed.
runTypedCases(mount, { losesOnRender: new Set(['WarPasswordInput', 'WarCodeEditor', 'WarInputGroup']) });
