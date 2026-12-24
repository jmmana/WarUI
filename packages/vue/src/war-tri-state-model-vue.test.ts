import { afterEach, expect, test, vi } from 'vitest';
import { createApp, h, nextTick, reactive } from 'vue';
import '@warlockcode/warui/components/tri-state-checkbox/war-tri-state-checkbox';
import { WarTriStateCheckbox } from './generated/WarTriStateCheckbox.js';

type Tri = HTMLElement & {
  value: string;
  getState(): string;
  updateComplete: Promise<unknown>;
};

afterEach(() => document.body.replaceChildren());

/** Mounts a tri-state with a `v-model` and records each report. */
async function bind(initial: string, extra: Record<string, unknown> = {}) {
  const model = reactive({ value: initial });
  const reported: string[] = [];
  createApp({
    render: () =>
      h(WarTriStateCheckbox, {
        ...extra,
        modelValue: model.value,
        'onUpdate:modelValue': (value: string) => {
          reported.push(value);
          model.value = value;
        },
      }),
  }).mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const element = document.querySelector('war-tri-state-checkbox') as Tri;
  await element.updateComplete;
  return { element, model, reported };
}

/** Clicks the control and waits for the binding. */
async function click(element: Tri) {
  element.shadowRoot!.querySelector<HTMLElement>('[part~="control"]')!.click();
  await element.updateComplete;
  await nextTick();
}

test('every click updates the v-model with the new state', async () => {
  const { element, model, reported } = await bind('unchecked');
  for (const next of ['indeterminate', 'checked', 'unchecked']) {
    await click(element);
    expect(model.value).toBe(next);
    expect(element.getState()).toBe(next);
  }
  expect(reported).toEqual(['indeterminate', 'checked', 'unchecked']);
});

test('the v-model keeps reporting the submit value', async () => {
  const names = { uncheckedValue: 'no', indeterminateValue: 'maybe', checkedValue: 'yes' };
  const { element, reported } = await bind('no', names);
  await click(element);
  await click(element);
  expect(reported).toEqual(['maybe', 'yes']);
  expect(element.value).toBe('yes');
});

test('a write by the app is shown, and a later click goes on from it', async () => {
  const { element, model } = await bind('unchecked');
  model.value = 'checked';
  await vi.waitFor(() => expect(element.getState()).toBe('checked'));
  await click(element);
  expect(model.value).toBe('unchecked');
});

test('a refused change leaves the v-model alone', async () => {
  const onChange = (event: Event) => event.preventDefault();
  const { element, reported } = await bind('unchecked', { onChange });
  await click(element);
  expect(reported).toEqual([]);
  expect(element.getState()).toBe('unchecked');
});
