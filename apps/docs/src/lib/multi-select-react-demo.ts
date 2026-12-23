// React and React Hook Form are downloaded only when this example runs.
import { cleanupOnRemoval } from './empty-state-framework-example.js';
import type { FormDemo } from './multi-select-form-example.js';

const skills = ['js', 'ts', 'css', 'go', 'rust'];

/** A real useForm and Controller around the React wrapper (MULT-A15-F21). */
export async function mountReactHookForm({ doc, form, select, button, show }: FormDemo): Promise<void> {
  const [{ WarMultiSelect }, React, { createRoot }, { useForm, Controller }, { flushSync }, { getMultiSelectRhfProps }] =
    await Promise.all([
      import('@warlockcode/warui-react'),
      import('react'),
      import('react-dom/client'),
      import('react-hook-form'),
      import('react-dom'),
      import('@warlockcode/warui'),
    ]);
  const { createElement: h } = React;
  const handles = { reset: () => {}, setValue: () => {} };
  type Mode = 'onBlur' | 'onChange' | 'onSubmit';

  function Profile({ mode }: { mode: Mode }) {
    const { control, handleSubmit, reset, setValue } = useForm({ mode, defaultValues: { skills: ['js'] } });
    handles.reset = () => reset();
    handles.setValue = () => setValue('skills', ['ts', 'go'], { shouldValidate: true, shouldDirty: true });
    return h(
      'form',
      { onSubmit: handleSubmit((values) => show({ submitted: values })), noValidate: true },
      h(Controller, {
        name: 'skills',
        control,
        rules: {
          required: 'Pick a skill.',
          validate: (value: string[]) =>
            value.length === 0 ? 'Pick a skill.' : value.length <= 3 || 'Pick at most 3 skills.',
        },
        render: ({ field, fieldState }) =>
          h(
            WarMultiSelect,
            { label: 'Skills', options: skills, ...getMultiSelectRhfProps(field, fieldState) } as never,
            h('span', { slot: 'error' }, fieldState.error?.message),
          ),
      }),
      h('button', { type: 'submit' }, 'Submit'),
    );
  }

  const host = doc.createElement('div');
  form.replaceWith(host);
  const root = createRoot(host);
  // A new key gives useForm the new mode.
  const render = (mode: Mode) => flushSync(() => root.render(h(Profile, { mode, key: mode })));
  select('mode', ['onBlur', 'onChange', 'onSubmit'], (v) => render(v as Mode));
  button('reset', () => handles.reset());
  button('setValue', () => handles.setValue());
  render('onBlur');
  cleanupOnRemoval(host, () => root.unmount());
}

export const reactHookFormSource = `import { useForm, Controller } from 'react-hook-form';
import { getMultiSelectRhfProps } from '@warlockcode/warui';
import { WarMultiSelect } from '@warlockcode/warui-react';

<Controller
  name="skills"
  control={control}
  rules={{ required: 'Pick a skill.', validate: (v) => v.length <= 3 || 'Pick at most 3 skills.' }}
  render={({ field, fieldState }) => (
    <WarMultiSelect label="Skills" options={skills} {...getMultiSelectRhfProps(field, fieldState)}>
      <span slot="error">{fieldState.error?.message}</span>
    </WarMultiSelect>
  )}
/>`;
