/** Registries keep tag names and id namespaces apart between bundles. */
export function selectCreateRegistry(namespace: string) {
  const tags = new Set<string>();
  let counter = 0;
  return {
    tag: (name: string) => `${namespace}-${name}`,
    define(name: string) {
      const tag = `${namespace}-${name}`;
      if (tags.has(tag)) return false;
      tags.add(tag);
      return true;
    },
    nextId: () => `${namespace}-${(counter += 1)}`,
    tags: () => [...tags],
  };
}


/** Contract an adapter must satisfy; returns one result per check. */
export function selectAdapterConformance(
  make: () => {
    select: (i: number) => void;
    value: () => string | undefined;
    open: () => boolean;
    toggle: () => void;
  },
) {
  const checks: [string, () => boolean][] = [
    ['starts without a value', () => make().value() === undefined],
    [
      'select sets the value',
      () => {
        const a = make();
        a.select(1);
        return a.value() === 'b';
      },
    ],
    [
      'toggle opens',
      () => {
        const a = make();
        a.toggle();
        return a.open();
      },
    ],
    [
      'toggle twice closes',
      () => {
        const a = make();
        a.toggle();
        a.toggle();
        return !a.open();
      },
    ],
  ];
  return checks.map(([name, run]) => ({ name, pass: run() }));
}


/** Dev warnings; the production variant is a no-op. */
export function selectCreateDiagnostics(dev: boolean) {
  const warnings: string[] = [];
  return {
    warnings,
    check(input: {
      label?: string;
      value?: unknown;
      values?: readonly unknown[];
    }) {
      if (!dev) return;
      if (!input.label) warnings.push('Missing accessible name');
      if (
        input.value !== undefined &&
        input.values &&
        !input.values.includes(input.value)
      )
        warnings.push(
          `Value ${JSON.stringify(input.value)} is not in the options`,
        );
    },
  };
}


/** Native form participation: FormData entries, reset and required validity. */
export function selectFormEntries(
  name: string,
  value: readonly string[] | string | undefined,
): [string, string][] {
  if (value === undefined) return [];
  const list: readonly string[] = typeof value === 'string' ? [value] : value;
  return list.map((v): [string, string] => [name, v]);
}


export const selectFormValid = (
  required: boolean,
  value: readonly string[] | string | undefined,
) =>
  !required ||
  (Array.isArray(value)
    ? value.length > 0
    : value !== undefined && value !== '');


/** Entry points with their gzip cost; features are separate and side-effect free. */
export const selectEntryPoints = [
  { entry: 'core', gzip: 4200, sideEffects: false },
  { entry: 'virtual', gzip: 1800, sideEffects: false },
  { entry: 'async', gzip: 1500, sideEffects: false },
  { entry: 'creatable', gzip: 900, sideEffects: false },
] as const;


export const selectEntryCost = (entries: readonly string[]) =>
  selectEntryPoints
    .filter((e) => entries.includes(e.entry))
    .reduce((s, e) => s + e.gzip, 0);
