import { createElement as h, useState, type ComponentType } from 'react';
import { createRequire } from 'node:module';
import { beforeAll, describe, expect, test } from 'vitest';
import { WarCheckbox } from './generated/WarCheckbox.js';
import { WarDatePicker } from './generated/WarDatePicker.js';
import { WarMultiSelect } from './generated/WarMultiSelect.js';
import { WarSwitch } from './generated/WarSwitch.js';
import { WarToggleButton } from './generated/WarToggleButton.js';

// The real renderer: the write-back depends on when React commits the answer.
const sampleRequire = createRequire(new URL('../../../apps/samples/package.json', import.meta.url).pathname);
const { createRoot } = sampleRequire('react-dom/client') as {
  createRoot: (at: Element) => { render(node: unknown): void; unmount(): void };
};

type Host = HTMLElement & { value: unknown; checked: unknown; pressed: unknown; select: (option: string) => void };
const pause = () => new Promise((done) => setTimeout(done, 60));
const options = ['a', 'b', 'c'];

interface Case {
  wrapper: ComponentType<never>;
  prop: 'value' | 'checked' | 'pressed';
  initial: unknown;
  extra: Record<string, unknown>;
}

/** Mounts a wrapper whose parent holds the value in state, and accepts or refuses changes. */
async function mount({ wrapper, prop, initial, extra }: Case, accept: boolean) {
  const heard: unknown[] = [];
  const app: { model: unknown; set: (next: unknown) => void } = { model: initial, set: () => undefined };
  function App() {
    const [value, set] = useState(initial);
    app.model = value;
    app.set = set;
    const onChange = (event: CustomEvent<Record<string, unknown>>) => {
      heard.push(event.detail[prop]);
      if (accept) set(event.detail[prop]);
    };
    const Field = wrapper as unknown as ComponentType<Record<string, unknown>>;
    return h(Field, { ...extra, [prop]: value, onChange });
  }
  const at = document.body.appendChild(document.createElement('div'));
  const root = createRoot(at);
  root.render(h(App));
  await pause();
  return { element: at.firstElementChild as Host, heard, app, root, at };
}

const multi: Case = { wrapper: WarMultiSelect, prop: 'value', initial: [], extra: { options, label: 'm' } };
const click = async (element: Host) => {
  element.shadowRoot!.querySelector<HTMLElement>('input, button, [part~=control]')!.click();
  await pause();
};

beforeAll(async () => {
  await import('@warlockcode/warui/components/checkbox/war-checkbox');
  await import('@warlockcode/warui/components/date-picker/war-date-picker');
  await import('@warlockcode/warui/components/multi-select/war-multi-select');
  await import('@warlockcode/warui/components/switch/war-switch');
  await import('@warlockcode/warui/components/toggle-button/war-toggle-button');
});

describe('React wrappers: putting the value back is not heard as a user choice', () => {
  test('two choices in a multi-select are two changes', async () => {
    const view = await mount(multi, true);
    for (const option of ['a', 'b']) {
      view.element.select(option);
      await pause();
    }
    expect(view.heard).toEqual([['a'], ['a', 'b']]);
    expect(view.element.value).toEqual(['a', 'b']);
  });

  test('a parent that refuses keeps the old value and hears each action once', async () => {
    const view = await mount(multi, false);
    for (const option of ['a', 'b']) {
      view.element.select(option);
      await pause();
    }
    expect(view.heard).toEqual([['a'], ['b']]);
    expect(view.element.value).toEqual([]);
  });

  test('a value the app sets itself is still reported, as the element does', async () => {
    const view = await mount(multi, true);
    view.app.set(['c']);
    await pause();
    expect(view.heard).toEqual([['c']]);
  });

  for (const [name, wrapper] of [['switch', WarSwitch], ['checkbox', WarCheckbox]] as const) {
    for (const accept of [true, false]) {
      test(`${name} with controlled checked, parent ${accept ? 'accepts' : 'refuses'}`, async () => {
        const view = await mount({ wrapper, prop: 'checked', initial: false, extra: { label: 'x', controlled: true } }, accept);
        await click(view.element);
        await click(view.element);
        expect(view.heard).toEqual(accept ? [true, false] : [true, true]);
        expect(view.element.checked).toBe(false);
      });
    }
  }

  test('a toggle button whose parent refuses stays released', async () => {
    const view = await mount({ wrapper: WarToggleButton, prop: 'pressed', initial: false, extra: { label: 't' } }, false);
    await click(view.element);
    expect(view.heard).toEqual([true]);
    expect(view.element.pressed).toBe(false);
  });

  test('a date field reports one change', async () => {
    const view = await mount({ wrapper: WarDatePicker, prop: 'value', initial: '2026-01-02', extra: { label: 'd' } }, true);
    const input = view.element.shadowRoot!.querySelector('input')!;
    input.focus();
    input.value = '05/06/2026';
    input.dispatchEvent(new InputEvent('input', { bubbles: true, composed: true }));
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, composed: true }));
    input.blur();
    await pause();
    expect(view.heard).toEqual(['2026-05-06']);
    expect(view.app.model).toBe('2026-05-06');
  });

  test('unmounting right after a change raises nothing more', async () => {
    const view = await mount(multi, true);
    view.element.select('a');
    view.root.unmount();
    await pause();
    expect(view.heard.length).toBeLessThanOrEqual(1);
    view.at.remove();
  });
});
