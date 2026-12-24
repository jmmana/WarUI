import { afterEach, expect, test, vi } from 'vitest';
import { createApp, h, nextTick, reactive } from 'vue';
import '@warlockcode/warui/components/color-picker/war-color-picker';
import '@warlockcode/warui/components/color-picker/war-color-picker-layout';
import '@warlockcode/warui/components/color-picker/war-color-picker-overlay';
import '@warlockcode/warui/components/date-time-picker/war-date-time-picker';
import '@warlockcode/warui/components/month-year-picker/full';
import '@warlockcode/warui/components/tree-view/war-tree-view';
import { WarColorPicker } from './generated/WarColorPicker.js';
import { WarDateTimePicker } from './generated/WarDateTimePicker.js';
import { WarMonthYearPicker } from './generated/WarMonthYearPicker.js';
import { WarTreeView } from './generated/WarTreeView.js';

afterEach(() => document.body.replaceChildren());

type Ready = HTMLElement & {
  updateComplete: Promise<unknown>;
  value: unknown;
  selectedKeys: string[];
  checkedKeys: string[];
  show(): void;
  clear(): void;
};

/** Mounts `component` with a `v-model` and records every value it reports. */
async function bind(
  component: unknown,
  tag: string,
  initial: unknown,
  props: Record<string, unknown> = {},
) {
  const state = reactive({ value: initial });
  const reported: unknown[] = [];
  createApp({
    render: () =>
      h(component as never, {
        ...props,
        modelValue: state.value,
        'onUpdate:modelValue': (value: unknown) => {
          reported.push(value);
          state.value = value;
        },
      }),
  }).mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const element = document.querySelector(tag) as Ready;
  await element.updateComplete;
  return { element, state, reported };
}

test('color picker: a chosen color reaches v-model in the element format', async () => {
  const { element, reported } = await bind(
    WarColorPicker,
    'war-color-picker',
    '#ff0000',
    { format: 'rgb' },
  );
  expect(reported).toEqual([]);
  element.show();
  const hue = await vi.waitFor(() => {
    const found = element.shadowRoot!.querySelector<HTMLElement>(
      '[data-panel="hue"] [role="slider"]',
    );
    expect(found).not.toBeNull();
    return found!;
  });
  hue.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  await nextTick();
  await element.updateComplete;
  expect(reported).toEqual([expect.stringMatching(/^rgb\(/)]);
  expect(reported[0]).not.toBe('#ff0000');
});

test('date picker: clearing the field reaches v-model, a new prop does not echo', async () => {
  const { element, state, reported } = await bind(
    WarDateTimePicker,
    'war-date-time-picker',
    '2026-01-02',
  );
  state.value = '2026-02-03';
  await nextTick();
  await element.updateComplete;
  expect(element.value).toBe('2026-02-03');
  expect(reported).toEqual([]);
  element.clear();
  await nextTick();
  expect(reported).toEqual([null]);
});

test('tree view: v-model holds the selected keys', async () => {
  const items = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Beta' },
  ];
  const { element, reported } = await bind(
    WarTreeView,
    'war-tree-view',
    ['a'],
    { items, selectionMode: 'single' },
  );
  expect(element.selectedKeys).toEqual(['a']);
  const rows = await vi.waitFor(() => {
    const found = element.shadowRoot!.querySelectorAll<HTMLElement>('.row');
    expect(found).toHaveLength(2);
    return found;
  });
  rows[1]!.click();
  await nextTick();
  await element.updateComplete;
  expect(reported).toEqual([['b']]);
  expect(element.selectedKeys).toEqual(['b']);
});

test('tree view with checkboxes: v-model holds the checked keys', async () => {
  const items = [
    { id: 'a', label: 'Alpha' },
    { id: 'b', label: 'Beta' },
  ];
  const { element, reported } = await bind(
    WarTreeView,
    'war-tree-view',
    ['a'],
    { items, checkboxes: true },
  );
  await vi.waitFor(() => expect(element.checkedKeys).toEqual(['a']));
  const rows = await vi.waitFor(() => {
    const found = element.shadowRoot!.querySelectorAll<HTMLElement>('.row');
    expect(found).toHaveLength(2);
    return found;
  });
  const box = () =>
    rows[1]!.querySelector<HTMLElement>('[part="checkbox"], .checkbox, input');
  await vi.waitFor(() => expect(box()).not.toBeNull());
  box()!.click();
  await nextTick();
  await element.updateComplete;
  expect(reported.at(-1)).toEqual(['a', 'b']);
});

test.each([
  ['selectedKeys', { selectionMode: 'single' }],
  ['checkedKeys', { checkboxes: true }],
] as const)('tree view: %s set directly is kept without a v-model', async (property, props) => {
  createApp({
    render: () =>
      h(WarTreeView as never, { ...props, items: [{ id: 'a', label: 'A' }, { id: 'b', label: 'B' }], [property]: ['b'] }),
  }).mount(document.body.appendChild(document.createElement('div')));
  await nextTick();
  const element = document.querySelector('war-tree-view') as unknown as Ready;
  await element.updateComplete;
  expect(element[property]).toEqual(['b']);
});

const monthCells = (element: Ready) =>
  vi.waitFor(() => {
    const cells = element.shadowRoot!.querySelectorAll<HTMLElement>('.myp-cell');
    expect(cells).toHaveLength(12);
    return cells;
  });

test('month picker: a picked period reaches v-model as the value object', async () => {
  const { element, state, reported } = await bind(
    WarMonthYearPicker,
    'war-month-year-picker',
    '2026-01',
    { inline: true },
  );
  expect(reported).toEqual([]);
  (await monthCells(element))[2]!.click();
  await nextTick();
  await element.updateComplete;
  expect(reported).toEqual([
    expect.objectContaining({ mode: 'month-year', month: 3, year: 2026 }),
  ]);
  expect(element.value).toEqual(reported[0]);
  element.clear();
  await nextTick();
  await element.updateComplete;
  expect(reported.at(-1)).toBeNull();
  expect(state.value).toBeNull();
  expect(element.value).toBeNull();
});

test('month picker: the value prop still works without v-model', async () => {
  const host = document.body.appendChild(document.createElement('div'));
  createApp({
    render: () => h(WarMonthYearPicker, { inline: true, value: '2026-05' }),
  }).mount(host);
  await nextTick();
  expect((host.firstElementChild as Ready).value).toBe('2026-05');
});
