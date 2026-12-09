import type { Example } from './examples.js';
import { cleanupOnRemoval } from './empty-state-framework-example.js';

/** How one component's state maps to a form field. */
export interface FormBinding {
  /** Element property that holds the field value. */
  prop: string;
  /** DOM event that reports a user change. */
  event: string;
  /** Matching prop name on the React wrapper. */
  reactEvent: string;
  /** Wrapper export name, e.g. `WarListBox`. */
  wrapper: string;
  /** Static properties such as items. */
  props: Record<string, unknown>;
  initial: unknown;
  /** A value pushed from outside, as a server update would. */
  external: unknown;
  read: (element: HTMLElement, detail: unknown) => unknown;
}

export const libraries = {
  'react-hook-form': 'React Hook Form',
  formik: 'Formik',
  'vee-validate': 'VeeValidate (Vue)',
} as const;

type Library = keyof typeof libraries;

interface Handles {
  reset(): void;
  external(): void;
}

type Show = (state: {
  value: unknown;
  dirty: boolean;
  touched: boolean;
}) => void;

async function mountReact(
  host: HTMLElement,
  library: Exclude<Library, 'vee-validate'>,
  b: FormBinding,
  show: Show,
  handles: Handles,
): Promise<() => void> {
  const [wrappers, React, { createRoot }, { flushSync }] = await Promise.all([
    import('@warlockcode/warui-react'),
    import('react'),
    import('react-dom/client'),
    import('react-dom'),
  ]);
  const { createElement: h, useEffect } = React;
  const Wrapper = (wrappers as unknown as Record<string, React.FC>)[b.wrapper]!;
  const field = (
    value: unknown,
    onChange: (next: unknown) => void,
    onBlur: () => void,
  ) =>
    h(Wrapper, {
      ...b.props,
      [b.prop]: value,
      [b.reactEvent]: (event: CustomEvent) =>
        onChange(b.read(event.currentTarget as HTMLElement, event.detail)),
      onBlur,
    } as never);

  let Demo: () => ReturnType<typeof h>;
  if (library === 'react-hook-form') {
    const { useForm, Controller, useWatch } = await import('react-hook-form');
    Demo = () => {
      const form = useForm({ defaultValues: { field: b.initial } });
      const value = useWatch({ control: form.control, name: 'field' });
      const { isDirty, touchedFields } = form.formState;
      handles.reset = () => form.reset();
      handles.external = () =>
        form.setValue('field', b.external, { shouldDirty: true });
      useEffect(() =>
        show({ value, dirty: isDirty, touched: !!touchedFields.field }),
      );
      return h(Controller, {
        name: 'field',
        control: form.control,
        render: ({ field: f }) => field(f.value, f.onChange, f.onBlur),
      });
    };
  } else {
    const { useFormik } = await import('formik');
    Demo = () => {
      const form = useFormik({
        initialValues: { field: b.initial },
        onSubmit: () => undefined,
      });
      handles.reset = () => form.resetForm();
      handles.external = () => void form.setFieldValue('field', b.external);
      useEffect(() =>
        show({
          value: form.values.field,
          dirty: form.dirty,
          touched: !!form.touched.field,
        }),
      );
      return field(
        form.values.field,
        (next) => void form.setFieldValue('field', next),
        () => void form.setFieldTouched('field'),
      );
    };
  }
  const root = createRoot(host);
  flushSync(() => root.render(h(Demo)));
  return () => root.unmount();
}

async function mountVue(
  host: HTMLElement,
  b: FormBinding,
  show: Show,
  handles: Handles,
): Promise<() => void> {
  const [wrappers, vue, { useForm, useField }] = await Promise.all([
    import('@warlockcode/warui-vue'),
    import('vue'),
    import('vee-validate'),
  ]);
  const Wrapper = (wrappers as unknown as Record<string, object>)[b.wrapper]!;
  const listener = `on${b.event
    .replace('war-', '')
    .replace(/(^|-)(\w)/g, (_, __, c: string) => c.toUpperCase())}`;
  const app = vue.createApp(
    vue.defineComponent({
      setup() {
        const form = useForm({ initialValues: { field: b.initial } });
        const field = useField<unknown>('field');
        handles.reset = () => form.resetForm();
        handles.external = () => field.setValue(b.external);
        vue.watchEffect(() =>
          show({
            value: field.value.value,
            dirty: field.meta.dirty,
            touched: field.meta.touched,
          }),
        );
        return () =>
          vue.h(
            Wrapper as never,
            {
              ...b.props,
              [b.prop]: vue.toRaw(field.value.value),
              [listener]: (event: CustomEvent) =>
                field.handleChange(
                  b.read(event.currentTarget as HTMLElement, event.detail),
                ),
              onFocusout: () => field.setTouched(true),
            } as never,
          );
      },
    }),
  );
  app.mount(host);
  return () => app.unmount();
}

export function formLibraryExample(options: {
  featureId: string;
  title: string;
  description: string;
  tag: string;
  binding: FormBinding;
}): Example {
  const { binding: b, tag } = options;
  const component = tag.replace('war-', '');
  const load = `await import('@warlockcode/warui/components/${component}/${tag}');`;
  const react = `// React Hook Form
<Controller name="field" control={control} render={({ field }) => (
  <${b.wrapper} ${b.prop}={field.value} onBlur={field.onBlur}
    ${b.reactEvent}={(e) => field.onChange(e.detail)} />
)} />

// Formik
<${b.wrapper} ${b.prop}={formik.values.field}
  onBlur={() => formik.setFieldTouched('field')}
  ${b.reactEvent}={(e) => formik.setFieldValue('field', e.detail)} />`;
  const vue = `const { value, handleChange } = useField('field');
<${b.wrapper} :${b.prop}="value" @${b.event.replace('war-', '')}="(e) => handleChange(e.detail)" />`;
  return {
    featureId: options.featureId,
    title: options.title,
    description: options.description,
    expectedBehavior:
      'The form library shows the value, dirty and touched state; Reset restores it and an outside update reaches the component.',
    status: 'stable',
    element: tag,
    controls: [
      {
        type: 'select',
        name: 'library',
        label: 'Form library',
        default: 'react-hook-form',
        options: Object.entries(libraries).map(([value, label]) => ({
          value,
          label,
        })),
      },
    ],
    sources: {
      html: `${load}\nelement.addEventListener('${b.event}', (e) => store.set('field', e.detail));`,
      react,
      angular: `<${tag} [${b.prop}]="control.value" (${b.event})="control.setValue($event.detail); control.markAsDirty()"></${tag}>`,
      vue,
      blazor: `<${b.wrapper} @bind-Value="Model.Field" />`,
    },
    async render(target, values) {
      const doc = target.ownerDocument;
      const library = String(values['library'] ?? 'react-hook-form') as Library;
      const host = doc.createElement('div');
      const state = doc.createElement('output');
      state.setAttribute('data-form-state', '');
      state.setAttribute('role', 'status');
      state.style.cssText = 'display:block;white-space:pre-wrap';
      const handles: Handles = { reset() {}, external() {} };
      const button = (label: string, run: () => void) => {
        const node = doc.createElement('button');
        node.type = 'button';
        node.textContent = label;
        node.addEventListener('click', run);
        return node;
      };
      target.replaceChildren(
        host,
        button('Update from outside', () => handles.external()),
        button('Reset form', () => handles.reset()),
        state,
      );
      const show: Show = (next) => {
        state.textContent = `value ${JSON.stringify(next.value)}\ndirty ${next.dirty}\ntouched ${next.touched}`;
      };
      const dispose =
        library === 'vee-validate'
          ? await mountVue(host, b, show, handles)
          : await mountReact(host, library, b, show, handles);
      cleanupOnRemoval(target, dispose);
    },
  };
}

export const detailValue = (_: HTMLElement, detail: unknown) =>
  (detail as { value: unknown }).value;
