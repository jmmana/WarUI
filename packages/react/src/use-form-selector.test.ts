import { act, createElement, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it } from 'vitest';
import '@warlockcode/warui/components/form/war-form';
import type { WarForm } from '@warlockcode/warui';
import { useFormSelector, type WarFormRef } from './use-form-selector.js';
Object.assign(globalThis, { IS_REACT_ACT_ENVIRONMENT: true });

it('FORM-A01-F16 renders again only when the selected slice changes', async () => {
  let renders = 0;
  let form: WarForm | null = null;
  function Cost({ formRef }: { formRef: WarFormRef }) {
    renders++;
    const country = useFormSelector(
      formRef,
      (state) => state.values['country'],
    );
    return createElement('output', null, String(country));
  }
  function Page() {
    const ref = useRef<WarForm>(null);
    return createElement(
      'div',
      null,
      createElement('war-form', {
        ref: (element: WarForm | null) => {
          form = element;
          ref.current = element;
        },
      }),
      createElement(Cost, { formRef: ref }),
    );
  }
  const host = document.body.appendChild(document.createElement('div'));
  const root = createRoot(host);
  await act(async () => {
    root.render(createElement(Page));
    await form?.getState();
  });
  await act(async () => {
    await form!.setValue('country', 'CO');
  });
  expect(host.querySelector('output')?.textContent).toBe('CO');
  const seen = renders;
  await act(async () => {
    await form!.setValue('name', 'Ada');
  });
  expect(renders).toBe(seen);
  await act(async () => {
    root.unmount();
    await Promise.resolve();
  });
  host.remove();
});
