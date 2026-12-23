/** `descriptor.constraints` and the list of allowed values, ready to use. */
import { devWarn } from '../../base/dev-warn.js';
import type {
  WarPropertyDescriptor,
  WarPropertyOption,
} from './property-grid-types.js';

export interface Choice {
  readonly value: unknown;
  readonly label: string;
  readonly disabled?: boolean;
  readonly icon?: string;
}

/** A descriptor with its `constraints` moved up to where they are read. */
export type EffectiveDescriptor = WarPropertyDescriptor & {
  /** `step` came from `constraints`, so a value must land on it. */
  readonly exactStep?: boolean;
};

const TAG = 'war-property-grid';

const effective = new WeakMap<object, EffectiveDescriptor>();

function createEffective(
  descriptor: WarPropertyDescriptor,
): EffectiveDescriptor {
  const rules = descriptor.constraints!;
  const merged = {
    ...descriptor,
    ...rules,
    exactStep: rules.step !== undefined,
  };
  if (merged.min !== undefined && merged.max !== undefined) {
    if (merged.min <= merged.max) return merged;
    devWarn(
      TAG,
      `min ${merged.min} is greater than max ${merged.max}; both ignored.`,
    );
    return { ...merged, min: undefined, max: undefined };
  }
  return merged;
}

/** The descriptor with what `constraints` says in place. */
export function getEffective(
  descriptor: WarPropertyDescriptor,
): EffectiveDescriptor {
  if (!descriptor.constraints) return descriptor;
  let found = effective.get(descriptor);
  if (!found) effective.set(descriptor, (found = createEffective(descriptor)));
  return found;
}

const lists = new WeakMap<object, readonly Choice[]>();

/** Primitives stand for themselves; objects and repeated values are left out. */
function createChoices(options: readonly WarPropertyOption[]): Choice[] {
  const seen = new Set<unknown>();
  return options.flatMap((option) => {
    const choice =
      typeof option === 'object' && option !== null
        ? { ...option, label: option.label ?? String(option.value) }
        : { value: option, label: String(option) };
    if (typeof choice.value === 'object' && choice.value !== null) {
      devWarn(
        TAG,
        `The option "${choice.label}" has an object as value; left out.`,
      );
      return [];
    }
    if (seen.has(choice.value)) {
      devWarn(TAG, `The option value "${String(choice.value)}" is repeated.`);
      return [];
    }
    seen.add(choice.value);
    return [choice];
  });
}

/** The options of a descriptor as value and label, without repeats. */
export function getChoices(
  descriptor: WarPropertyDescriptor,
): readonly Choice[] {
  const { options } = descriptor;
  if (!options) return [];
  let found = lists.get(options);
  if (!found) lists.set(options, (found = createChoices(options)));
  return found;
}

/** The default of a property: a function makes a fresh one each time. */
export function getDefault({ defaultValue }: WarPropertyDescriptor): unknown {
  return typeof defaultValue === 'function'
    ? (defaultValue as () => unknown)()
    : defaultValue;
}
