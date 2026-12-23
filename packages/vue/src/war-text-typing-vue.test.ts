import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp, h, ref, type App, type Component } from 'vue';
import { afterEach, expect, test } from 'vitest';
import { NOT_TYPED, TYPED_FIELDS, runTypedCases, type Answer, type TypedField } from '../../components/src/test-support/typed-fields.js';

let app: App | undefined;
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.replaceChildren();
});

async function mount(field: TypedField, answer: Answer) {
  await import(/* @vite-ignore */ `../../components/src/components/${field.module}.js`);
  const wrapper = (await import(/* @vite-ignore */ `./generated/${field.name}.js`)) as Record<string, Component>;
  const value = ref('ab');
  const turn = ref(0);
  const update = (next: string) => {
    if (answer === 'accept') value.value = next;
    if (answer === 'upper') value.value = next.toUpperCase();
    if (answer === 'late') setTimeout(() => (value.value = next), 30);
  };
  app = createApp({
    render: () => h(wrapper[field.name]!, { label: field.name, 'data-turn': turn.value, modelValue: value.value, 'onUpdate:modelValue': update }),
  });
  app.mount(document.body.appendChild(document.createElement('div')));
  return { host: document.querySelector<HTMLElement>(field.tag)!, model: () => value.value, set: (next: string) => (value.value = next), tick: () => (turn.value += 1) };
}

// Known limit, as in 2.0.0: like `v-model` on a native input, these keep a refused text on screen.
runTypedCases(mount, { keepsRefused: new Set(['WarTextArea', 'WarPasswordInput', 'WarCodeEditor', 'WarInputGroup']) });

test('every wrapper with a v-model is in the typing table or says why not', () => {
  const folder = join(__dirname, 'generated');
  const listed = new Set<string>([...TYPED_FIELDS.map((field) => field.name), ...Object.keys(NOT_TYPED)]);
  const missing = readdirSync(folder)
    .filter((file) => readFileSync(join(folder, file), 'utf8').includes("'update:modelValue'"))
    .map((file) => file.replace(/\.ts$/, ''))
    .filter((name) => !listed.has(name));
  expect(missing).toEqual([]);
});
