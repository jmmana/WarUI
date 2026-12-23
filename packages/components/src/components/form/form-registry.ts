/** `getFieldRegistry()`: what each field is bound to and how, read-only. */
import type { FormController } from './form-controller.js';
import type { WarFormRegistryEntry } from './form-option-types.js';
import { getRegisteredPaths } from './form-rename.js';
import { getUnmountPolicy } from './form-unmount.js';

/** Every field with its binding, mode, policy and state, as read-only copies. */
export function getFieldRegistry(
  form: FormController,
): readonly WarFormRegistryEntry[] {
  const { values, checks } = form;
  return Object.freeze(
    getRegisteredPaths(form).map((path) => {
      const group = form.groups.find((other) => other.path === path);
      const elements = (group?.elements ??
        [form.refs.get(path)].filter(Boolean)) as HTMLElement[];
      const rule = values.getRule(path);
      const first = elements[0];
      return Object.freeze({
        path,
        binding: !first
          ? 'detached'
          : form.adapted.has(path)
            ? 'adapter'
            : !group
              ? 'controller'
              : first.localName.includes('-')
                ? 'custom'
                : 'native',
        mode: rule?.mode ?? form.host.defaultFieldMode ?? 'uncontrolled',
        transforms: (
          [
            'parse',
            'format',
            'trim',
            'valueAsNumber',
            'valueAsDate',
            'emptyAs',
          ] as const
        ).filter((name) => rule && name in rule && rule[name] !== false),
        unmountPolicy: getUnmountPolicy(form, path),
        isDirty: values.isFieldDirty(path),
        isTouched: values.touched.has(path),
        error: checks.errors[path]?.[0],
        elements: Object.freeze([...elements]),
      } satisfies WarFormRegistryEntry);
    }),
  );
}
