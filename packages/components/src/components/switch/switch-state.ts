/** Pure state rules of WarSwitch: states, cycling, resolving and value mapping. */

export type WarSwitchState = 'on' | 'off' | 'mixed';
export type WarSwitchStep = 'on' | 'off' | 'unset';
export type WarSwitchResolveMode = 'on' | 'off' | 'previous';

/** The two fields that define the state; `checked` is kept underneath a mixed state. */
export interface SwitchModel {
  checked: boolean;
  indeterminate: boolean;
}

export const DEFAULT_CYCLE: readonly WarSwitchStep[] = ['off', 'on', 'unset'];
const ALIASES: Readonly<Record<string, WarSwitchStep>> = {
  on: 'on',
  off: 'off',
  unset: 'unset',
  mixed: 'unset',
  inherit: 'unset',
};

export function stateOf(model: SwitchModel): WarSwitchState {
  return model.indeterminate ? 'mixed' : model.checked ? 'on' : 'off';
}

/** Parses a cycle such as `"off on unset"`; unknown or duplicate words are dropped and fewer than two steps fall back to the default. */
export function parseCycle(text: string | undefined): readonly WarSwitchStep[] {
  const steps: WarSwitchStep[] = [];
  for (const word of (text ?? '').toLowerCase().split(/[\s,]+/)) {
    const step = Object.hasOwn(ALIASES, word) ? ALIASES[word] : undefined;
    if (step && !steps.includes(step)) steps.push(step);
  }
  return steps.length >= 2 ? steps : DEFAULT_CYCLE;
}

function apply(step: WarSwitchStep, model: SwitchModel): SwitchModel {
  if (step === 'on') return { checked: true, indeterminate: false };
  if (step === 'off') return { checked: false, indeterminate: false };
  return { checked: model.checked, indeterminate: true };
}

export interface NextOptions {
  triState: boolean;
  cycle: readonly WarSwitchStep[];
  resolveMode: WarSwitchResolveMode;
}

/** The model a click leads to: the next cycle step, the resolution of a mixed state, or a plain toggle. */
export function nextModel(
  model: SwitchModel,
  options: NextOptions,
): SwitchModel {
  if (options.triState) {
    const current: WarSwitchStep = model.indeterminate
      ? 'unset'
      : model.checked
        ? 'on'
        : 'off';
    const index = options.cycle.indexOf(current);
    const step = options.cycle[(index + 1) % options.cycle.length] ?? 'on';
    return apply(step, model);
  }
  if (model.indeterminate) {
    if (options.resolveMode === 'previous')
      return { checked: model.checked, indeterminate: false };
    return apply(options.resolveMode === 'off' ? 'off' : 'on', model);
  }
  return { checked: !model.checked, indeterminate: false };
}

/** Text of a mapped value for form submission; `null` means "submit nothing". @exception default-path */
export function serializeValue(value: unknown): string | null {
  if (value === undefined || value === null) return null;
  if (typeof value === 'string') return value;
  if (
    typeof value === 'number' ||
    typeof value === 'boolean' ||
    typeof value === 'bigint'
  )
    return String(value);
  try {
    return JSON.stringify(value) ?? null;
  } catch {
    return null;
  }
}
