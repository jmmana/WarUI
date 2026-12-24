/**
 * An app may answer a `v-model` after the next keystroke. The test hands each
 * answer over itself, so no timer decides the order.
 */
import { createApp, h, nextTick, ref, type App, type Component } from 'vue';
import { afterEach, beforeAll, describe, expect, test } from 'vitest';
import { WarTextArea } from './generated/WarTextArea.js';
import { WarCodeEditor } from './generated/WarCodeEditor.js';
import { WarPinInput } from './generated/WarPinInput.js';

let app: App | undefined;
// Imported by path at run time, so the typecheck does not pull the element sources in.
beforeAll(async () => {
  for (const name of ['text-area', 'code-editor', 'pin-input'])
    await import(/* @vite-ignore */ `../../components/src/components/${name}/war-${name}.js`);
});
afterEach(() => {
  app?.unmount();
  app = undefined;
  document.body.replaceChildren();
});

/** Lets Vue write the props and the element draw them. */
async function settle(): Promise<void> {
  for (let turn = 0; turn < 3; turn += 1) {
    await nextTick();
    await new Promise((done) => setTimeout(done, 0));
  }
}

async function mount(wrapper: Component, tag: string, initial: string) {
  const value = ref(initial);
  const reported: string[] = [];
  app = createApp({
    render: () => h(wrapper, { label: tag, modelValue: value.value, 'onUpdate:modelValue': (next: string) => reported.push(next) }),
  });
  app.mount(document.body.appendChild(document.createElement('div')));
  const host = document.querySelector<HTMLElement & { value: string }>(tag)!;
  await settle();
  await new Promise((done) => setTimeout(done, 40));
  /** The app applies the oldest text it has been told. */
  const answer = async (): Promise<void> => {
    const next = reported.shift();
    if (next !== undefined) value.value = next;
    await settle();
  };
  const set = async (next: string): Promise<void> => {
    value.value = next;
    await settle();
  };
  return { host, answer, set, reported, model: () => value.value };
}

type Box = HTMLInputElement | HTMLTextAreaElement;

function insert(box: Box, text: string): void {
  const start = box.selectionStart ?? 0;
  box.setRangeText(text, start, box.selectionEnd ?? 0);
  box.setSelectionRange(start + text.length, start + text.length);
  box.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: text }));
}

const TEXT_FIELDS = [
  { name: 'WarTextArea', wrapper: WarTextArea, tag: 'war-text-area' },
  { name: 'WarCodeEditor', wrapper: WarCodeEditor, tag: 'war-code-editor' },
];

describe.each(TEXT_FIELDS)('$name with a late v-model', ({ wrapper, tag }) => {
  async function open() {
    const mounted = await mount(wrapper, tag, 'ab');
    const box = mounted.host.shadowRoot!.querySelector<Box>('textarea, input:not([type=hidden])')!;
    box.focus();
    box.setSelectionRange(2, 2);
    return { ...mounted, box };
  }

  test('keeps what was typed when older answers arrive between keystrokes', async () => {
    const { box, answer, reported, model } = await open();
    insert(box, 'c');
    insert(box, 'd');
    await answer();
    insert(box, 'e');
    await answer();
    insert(box, 'f');
    while (reported.length) await answer();
    expect(box.value).toBe('abcdef');
    expect(model()).toBe('abcdef');
  });

  test.each([
    ['an uppercased answer', 'ABC'],
    ['a reset', ''],
    ['a value of its own', 'other'],
  ])('still applies %s', async (_what, next) => {
    const { box, set } = await open();
    insert(box, 'c');
    await set(next);
    expect(box.value).toBe(next);
  });

  test('applies a value typed before, once every answer has arrived', async () => {
    const { box, answer, reported, set } = await open();
    insert(box, 'c');
    insert(box, 'd');
    while (reported.length) await answer();
    await set('abc');
    expect(box.value).toBe('abc');
  });
});

test('WarPinInput with a late v-model keeps the cells typed after an older answer', async () => {
  const { host, answer, set, reported, model } = await mount(WarPinInput, 'war-pin-input', '');
  await set('1');
  const cells = host.shadowRoot!.querySelectorAll<HTMLInputElement>('input');
  cells[1]!.focus();
  const type = async (character: string): Promise<void> => {
    const cell = host.shadowRoot!.activeElement as HTMLInputElement;
    cell.value = character;
    cell.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true, inputType: 'insertText', data: character }));
    await settle();
  };
  await type('2');
  await type('3');
  await answer();
  await type('4');
  while (reported.length) await answer();
  expect(host.value).toBe('1234');
  expect(model()).toBe('1234');
});
