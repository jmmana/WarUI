/** Form extras: `schemaAdapter`, the missing `valueField` warning and `validateDeps` names. */
import type { WarFeatureController } from '../../../base/features.js';
import type { MultiSelectSchemaAdapter } from '../ms-schema.js';
import type { MultiSelectIssue } from '../ms-validation.js';
import type { MultiSelectHost } from '../multi-select-host.js';

interface SchemaRun {
  adapter: MultiSelectSchemaAdapter;
  values: readonly unknown[];
  issues: readonly MultiSelectIssue[];
}

const runs = new WeakMap<object, SchemaRun>();

/**
 * The issues of `schemaAdapter` for these values. An async answer shows as
 * pending until it arrives; only the answer for the latest values counts.
 */
export function getSchemaIssues(host: MultiSelectHost, values: readonly unknown[]): readonly MultiSelectIssue[] {
  const adapter = host.schemaAdapter;
  if (!adapter) return [];
  const old = runs.get(host);
  if (
    old?.adapter === adapter &&
    old.values.length === values.length &&
    old.values.every((value, i) => Object.is(value, values[i]))
  )
    return old.issues;
  const run: SchemaRun = { adapter, values: [...values], issues: [] };
  runs.set(host, run);
  const failed = [{ key: 'failed', message: '' }];
  let result: ReturnType<MultiSelectSchemaAdapter>;
  try {
    result = adapter(run.values);
  } catch (error) {
    console.warn('war-multi-select: schemaAdapter threw', error);
    result = failed;
  }
  if (!('then' in result)) return (run.issues = result);
  run.issues = [{ key: 'pending', message: '' }];
  void result
    .catch(() => failed)
    .then((issues) => {
      if (runs.get(host) !== run) return;
      run.issues = issues;
      host.revalidate();
    });
  return run.issues;
}

/** Warns once when an option object lacks the property named by `valueField`. */
function handleValueFieldCheck(host: MultiSelectHost, warned: Set<string>): void {
  const field = host.valueField;
  if (!field || host.getOptionValue || warned.has(field)) return;
  const missing = host.optionModel.options.some((option) => {
    const item: unknown = option.item;
    return item !== null && typeof item === 'object' && !(field in item);
  });
  if (!missing) return;
  warned.add(field);
  console.warn(`war-multi-select: an option has no "${field}" property (valueField)`);
}

type Dependent = Element & { validateDeps?: readonly unknown[] };

/** The field a dependency stands for: the element itself, or the form control with that name. */
function getDependency(field: Dependent, dep: unknown): Dependent | null {
  if (typeof dep !== 'string') return dep instanceof Element ? dep : null;
  const form = (field as Element & { form?: HTMLFormElement | null }).form;
  const found = form?.elements.namedItem(dep);
  return found instanceof Element ? found : null;
}

/** The names along a chain of `validateDeps` that leads back to the field. */
function getDependencyCycle(start: Dependent): string[] | undefined {
  const seen = new Set<Dependent>();
  const visit = (field: Dependent, path: string[]): string[] | undefined => {
    for (const dep of field.validateDeps ?? []) {
      const next = getDependency(field, dep);
      if (!next) continue;
      const names = [...path, next.getAttribute('name') || next.localName];
      if (next === start) return names;
      if (seen.has(next)) continue;
      seen.add(next);
      const cycle = visit(next, names);
      if (cycle) return cycle;
    }
    return undefined;
  };
  return visit(start, [start.getAttribute('name') || start.localName]);
}

/** Re-checks the field when a form field named in `validateDeps` changes. */
export function createController(host: MultiSelectHost): WarFeatureController {
  const warned = new Set<string>();
  const element = host as unknown as Dependent;
  let root: Node | undefined;
  let seen: { options?: unknown; valueField?: string | undefined; deps?: unknown } = {};
  const onChange = (event: Event): void => {
    const target = event.composedPath()[0];
    const source = event.type === 'war-change' ? event.target : target;
    if (source === element || !(source instanceof Element)) return;
    const name = source.getAttribute('name');
    if (name && host.validateDeps?.includes(name)) host.revalidate();
  };
  return {
    hostConnected() {
      root = element.getRootNode();
      root.addEventListener('change', onChange);
      root.addEventListener('war-change', onChange);
    },
    hostDisconnected() {
      root?.removeEventListener('change', onChange);
      root?.removeEventListener('war-change', onChange);
    },
    // The field's own `updated` does not reach feature controllers, so changes are compared here.
    hostUpdated() {
      const { options, valueField, validateDeps: deps } = host;
      if (options !== seen.options || valueField !== seen.valueField) handleValueFieldCheck(host, warned);
      const moved = deps !== seen.deps;
      seen = { options, valueField, deps };
      if (!moved) return;
      const cycle = getDependencyCycle(element);
      if (cycle) console.warn(`war-multi-select: validateDeps cycle ${cycle.join(' -> ')}`);
    },
  };
}
