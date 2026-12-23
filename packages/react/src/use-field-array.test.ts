import { act, createElement, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import '@warlockcode/warui/components/form/war-form';
import type { WarForm } from '@warlockcode/warui';
import { useFieldArray, type UseFieldArrayResult } from './use-field-array.js';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('FORM-A02-F21 keeps each row key when rows move', async () => {
  let list: UseFieldArrayResult | undefined;
  let form: WarForm | null = null;
  function Rows() {
    const ref = useRef<WarForm>(null);
    list = useFieldArray(ref, 'tasks');
    return createElement(
      'war-form',
      {
        ref: (element: WarForm | null) => {
          form = element;
          ref.current = element;
          if (element && !element.hasAttribute('data-started')) {
            element.setAttribute('data-started', '');
            element.initialValues = { tasks: ['a', 'b'] };
          }
        },
      },
      list.fields.map((row) =>
        createElement('input', { key: row.key, name: row.path }),
      ),
    );
  }
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  const settle = () =>
    act(() => new Promise<void>((resolve) => setTimeout(resolve, 10)));
  await act(() => Promise.resolve(root.render(createElement(Rows))));
  await settle();
  for (let tries = 0; list!.fields.length < 2 && tries < 100; tries++)
    await settle();
  const keys = list!.fields.map((row) => row.key);
  await act(() => list!.move(1, 0));
  await settle();
  expect(list!.fields.map((row) => row.key)).toEqual([keys[1], keys[0]]);
  expect(form!.getValue('tasks')).toEqual(['b', 'a']);
  await act(() => Promise.resolve(root.unmount()));
  host.remove();
});
