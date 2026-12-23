import { afterEach, expect, test, vi } from 'vitest';
import { createApp, h, nextTick, reactive } from 'vue';
import '@warlockcode/warui/components/checkbox/war-checkbox';
import '@warlockcode/warui/components/switch/war-switch';
import '@warlockcode/warui/components/toggle-button/war-toggle-button';
import '@warlockcode/warui/components/tri-state-checkbox/war-tri-state-checkbox';
import { WarCheckbox } from './generated/WarCheckbox.js';
import { WarSwitch } from './generated/WarSwitch.js';
import { WarToggleButton } from './generated/WarToggleButton.js';
import { WarTriStateCheckbox } from './generated/WarTriStateCheckbox.js';

type Toggle = HTMLElement & {
  checked: boolean;
  pressed: boolean;
  state: string;
  value: string;
  updateComplete: Promise<unknown>;
};

const BOOLEAN_CASES = [
  { tag: 'war-checkbox', component: WarCheckbox, property: 'checked' },
  { tag: 'war-switch', component: WarSwitch, property: 'checked' },
  { tag: 'war-toggle-button', component: WarToggleButton, property: 'pressed' },
] as const;

afterEach(() => document.body.replaceChildren());

/** Mounts `component` with a two-way binding on `model` and records each report. */
async function bind(component: unknown, tag: string, model: string, initial: unknown) {
  const state = reactive({ value: initial });
  const reported: unknown[] = [];
  createApp({
    render: () =>
      h(component as never, {
        [model]: state.value,
        [`onUpdate:${model}`]: (value: unknown) => {
          reported.push(value);
          state.value = value;
        },
      }),
  }).mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const element = document.querySelector(tag) as Toggle;
  await element.updateComplete;
  return { element, state, reported };
}

/** Clicks the element the way a user does and waits for the binding. */
async function click(element: Toggle) {
  const find = (selector: string) => element.shadowRoot!.querySelector<HTMLElement>(selector);
  const target = find('[part~="control"]') ?? find('[part~="base"]') ?? find('button');
  (target ?? element).dispatchEvent(new MouseEvent('click', { bubbles: true, composed: true, detail: 1 }));
  await element.updateComplete;
  await nextTick();
}

test.each(BOOLEAN_CASES)('$tag: a boolean v-model follows the state both ways', async ({ tag, component, property }) => {
  const { element, state, reported } = await bind(component, tag, 'modelValue', false);
  await click(element);
  await vi.waitFor(() => expect(state.value).toBe(true));
  expect(reported).toEqual([true]);
  state.value = false;
  await vi.waitFor(() => expect(element[property]).toBe(false));
  state.value = true;
  await vi.waitFor(() => expect(element[property]).toBe(true));
});

test.each(BOOLEAN_CASES)('$tag: v-model:state-property works on its own', async ({ tag, component, property }) => {
  const { element, reported } = await bind(component, tag, property, false);
  await click(element);
  await vi.waitFor(() => expect(reported).toEqual([true]));
});

test('war-checkbox: a text v-model keeps reporting the submit value', async () => {
  const { element, reported } = await bind(WarCheckbox, 'war-checkbox', 'modelValue', 'yes');
  expect(element.value).toBe('yes');
  await click(element);
  await vi.waitFor(() => expect(reported).toEqual(['yes']));
  expect(element.checked).toBe(true);
  await click(element);
  expect(element.checked).toBe(false);
});

test('war-tri-state-checkbox: v-model:state reports the new state', async () => {
  const { element, reported } = await bind(WarTriStateCheckbox, 'war-tri-state-checkbox', 'state', 'unchecked');
  await click(element);
  await vi.waitFor(() => expect(reported).toEqual(['indeterminate']));
});
