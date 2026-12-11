/** Framework-neutral adapter contract helpers shared by the generated wrappers. */

export type WarButtonAdapterFramework =
  'angular' | 'vue' | 'svelte' | 'solid' | 'react';

export interface WarButtonAdapterState {
  disabled?: boolean;
  loading?: boolean;
}

/** Activation output rule: never emit while disabled or loading. */
export function warButtonCanActivate(state: WarButtonAdapterState): boolean {
  return !state.disabled && !state.loading;
}

/** Emits through `emit` only when the button can activate; returns whether it did. */
export function warButtonGuardedActivate<Event>(
  state: WarButtonAdapterState,
  event: Event,
  emit: (event: Event) => void,
): boolean {
  if (!warButtonCanActivate(state)) return false;
  emit(event);
  return true;
}

/** Merges host classes with user classes, preserving order and removing duplicates. */
export function warButtonMergeClasses(
  ...sources: readonly (string | readonly string[] | undefined | false)[]
): string {
  const seen = new Set<string>();
  for (const source of sources) {
    if (!source) continue;
    const tokens = typeof source === 'string' ? source.split(/\s+/) : source;
    for (const token of tokens) if (token) seen.add(token);
  }
  return [...seen].join(' ');
}

/** Icon-only: the default slot has no content but a start or end slot does. */
export function warButtonIsIconOnly(slots: {
  default?: boolean;
  start?: boolean;
  end?: boolean;
}): boolean {
  return !slots.default && Boolean(slots.start || slots.end);
}

export interface WarButtonAdapterDescriptor {
  framework: WarButtonAdapterFramework;
  /** Selector or component name consumers write. */
  usage: string;
  activation: string;
  slots: readonly string[];
  attributePassThrough: 'host' | 'rest-props' | 'attrs' | 'spread';
  ssrSafeImport: boolean;
}

export const warButtonAdapterDescriptors: Readonly<
  Record<WarButtonAdapterFramework, WarButtonAdapterDescriptor>
> = {
  angular: {
    framework: 'angular',
    usage: 'button[warButton]',
    activation: 'warActivate',
    slots: ['[warStartIcon]', '[warEndIcon]'],
    attributePassThrough: 'host',
    ssrSafeImport: true,
  },
  vue: {
    framework: 'vue',
    usage: 'WarButton',
    activation: 'activate',
    slots: ['default', 'start', 'end', 'loading'],
    attributePassThrough: 'attrs',
    ssrSafeImport: true,
  },
  svelte: {
    framework: 'svelte',
    usage: 'WarButton',
    activation: 'onactivate',
    slots: ['children', 'start', 'end'],
    attributePassThrough: 'rest-props',
    ssrSafeImport: true,
  },
  solid: {
    framework: 'solid',
    usage: 'WarButton',
    activation: 'onActivate',
    slots: ['children', 'start', 'end'],
    attributePassThrough: 'spread',
    ssrSafeImport: true,
  },
  react: {
    framework: 'react',
    usage: 'WarButton',
    activation: 'onActivate',
    slots: ['children', 'start', 'end'],
    attributePassThrough: 'spread',
    ssrSafeImport: true,
  },
};

/** Validates a descriptor against the shared contract; returns problems. */
export function warButtonCheckAdapterDescriptor(
  descriptor: WarButtonAdapterDescriptor,
): string[] {
  const problems: string[] = [];
  if (!descriptor.activation) problems.push('missing activation event');
  if (!descriptor.slots.length) problems.push('missing content slots');
  if (!descriptor.ssrSafeImport)
    problems.push('import touches browser globals');
  return problems;
}

export interface WarButtonAdapterSubject {
  /** Returns the number of activations after attempting one click in the state. */
  activate(state: WarButtonAdapterState): number;
  /** Final class string for host class `war` plus user class `custom`. */
  classes(): string;
}

export interface WarButtonConformanceRow {
  check: string;
  pass: boolean;
}

/** Runs the shared conformance cases against one adapter implementation. */
export function warButtonRunConformance(
  subject: WarButtonAdapterSubject,
): WarButtonConformanceRow[] {
  const classes = subject.classes().split(/\s+/);
  return [
    { check: 'activates when enabled', pass: subject.activate({}) === 1 },
    {
      check: 'ignores activation when disabled',
      pass: subject.activate({ disabled: true }) === 0,
    },
    {
      check: 'ignores activation when loading',
      pass: subject.activate({ loading: true }) === 0,
    },
    {
      check: 'merges host and user classes',
      pass: classes.includes('war') && classes.includes('custom'),
    },
  ];
}

/** Subject built from the shared helpers, used as the reference adapter. */
export function warButtonReferenceSubject(): WarButtonAdapterSubject {
  return {
    activate(state) {
      let count = 0;
      warButtonGuardedActivate(state, null, () => count++);
      return count;
    },
    classes: () => warButtonMergeClasses('war', 'custom war'),
  };
}
