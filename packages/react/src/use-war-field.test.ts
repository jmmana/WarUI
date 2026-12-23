import { act, createElement, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import '@warlockcode/warui/components/form/war-form';
import type { WarForm } from '@warlockcode/warui';
import type { WarFormRef } from './use-form-selector.js';
import { useFieldArray } from './use-field-array.js';
import { useFieldState, useWarField } from './use-war-field.js';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

const settle = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 20)));

/** Waits for `check` to pass: the form code loads when it is first needed. */
const waitForDraw = (check: () => void) =>
  vi.waitFor(
    async () => {
      await settle();
      check();
    },
    { timeout: 15_000 },
  );

/** A war-form with `values`, and `draw` rendered inside it with `props`. */
async function mount<P extends object>(
  draw: (ref: WarFormRef, props: P) => void,
  first: P,
) {
  let form: WarForm | null = null;
  function Child({ formRef, ...props }: P & { formRef: WarFormRef }) {
    draw(formRef, props as unknown as P);
    return null;
  }
  function Page(props: P) {
    const ref = useRef<WarForm>(null);
    return createElement(
      'war-form',
      {
        ref: (element: WarForm | null) => {
          ref.current = element;
          if (element && !form) {
            element.initialValues = {
              a: 'first',
              b: 'second',
              listA: [1, 2],
              listB: [3],
            };
            form = element;
          }
        },
      },
      createElement(Child<P>, { ...props, formRef: ref }),
    );
  }
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const render = async (props: P) => {
    await act(() =>
      Promise.resolve(root.render(createElement(Page<P>, props))),
    );
  };
  await render(first);
  return { render, getForm: () => form! };
}

it('FORM-A02-F11 useWarField follows changed disabled and readOnly', async () => {
  let drawn: ReturnType<typeof useWarField>;
  const { render } = await mount<{ isOff: boolean }>(
    (ref, { isOff }) => {
      drawn = useWarField(ref, 'a', { disabled: isOff, readOnly: isOff });
    },
    { isOff: false },
  );
  await waitForDraw(() => expect(drawn?.field.disabled).toBe(false));
  await render({ isOff: true });
  await waitForDraw(() => {
    expect(drawn?.field.disabled).toBe(true);
    expect(drawn?.field.readOnly).toBe(true);
  });
  await render({ isOff: false });
  await waitForDraw(() => expect(drawn?.field.disabled).toBe(false));
}, 30_000);

it('FORM-A02-F13 never draws the data of the path before', async () => {
  const seen: [string, unknown, unknown, unknown][] = [];
  const { render } = await mount<{ name: 'a' | 'b' }>(
    (ref, { name }) => {
      const list = name === 'a' ? 'listA' : 'listB';
      const state = useFieldState(ref, name);
      const field = useWarField(ref, name);
      const { fields } = useFieldArray(ref, list);
      seen.push([
        name,
        state?.value,
        field?.field.value,
        fields.map((row) => row.value).join(),
      ]);
    },
    { name: 'a' },
  );
  // Path `a` has to be on screen first, or there is nothing to leak.
  await waitForDraw(() =>
    expect(seen.at(-1)).toEqual(['a', 'first', 'first', '1,2']),
  );
  seen.length = 0;
  await render({ name: 'b' });
  await waitForDraw(() =>
    expect(seen.at(-1)).toEqual(['b', 'second', 'second', '3']),
  );
  // Every frame since the change, the ones drawn while waiting included.
  for (const [name, state, field, rows] of seen) {
    expect(name).toBe('b');
    expect([undefined, 'second']).toContain(state);
    expect([undefined, 'second']).toContain(field);
    expect(['', '3']).toContain(rows);
  }
}, 30_000);
