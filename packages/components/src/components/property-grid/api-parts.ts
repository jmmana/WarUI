/** The five parts of the state and which of them are wanted (F08). */
import type {
  WarPropertyApiState,
  WarPropertyPartFilter,
  WarPropertyStatePart,
} from './api-types.js';

export const PART_KEYS: Readonly<
  Record<WarPropertyStatePart, readonly (keyof WarPropertyApiState)[]>
> = {
  expandedCategories: ['expandedCategories', 'expandedPaths'],
  splitterWidth: ['splitterWidth', 'splitterUnit'],
  sortMode: ['sortMode', 'sortDirection', 'categorySortMode', 'pinned'],
  searchText: ['searchText', 'searchOptions'],
  scroll: ['scroll'],
};

export const PARTS = Object.keys(PART_KEYS) as WarPropertyStatePart[];

/** `exclude` wins; an `include` that is empty leaves nothing. */
export const getParts = ({
  include,
  exclude,
}: WarPropertyPartFilter): WarPropertyStatePart[] =>
  PARTS.filter(
    (part) => (include?.includes(part) ?? true) && !exclude?.includes(part),
  );

/** The version and the keys of the parts, nothing else. */
export function getPicked(
  state: WarPropertyApiState,
  parts: readonly WarPropertyStatePart[],
): WarPropertyApiState {
  const keys = parts.flatMap((part) => PART_KEYS[part]);
  return Object.fromEntries(
    Object.entries(state).filter(
      ([key]) => key === 'version' || (keys as string[]).includes(key),
    ),
  ) as unknown as WarPropertyApiState;
}

/** The parts that differ between two states. */
export const getChangedParts = (
  before: WarPropertyApiState,
  after: WarPropertyApiState,
): WarPropertyStatePart[] =>
  PARTS.filter((part) =>
    PART_KEYS[part].some(
      (key) => JSON.stringify(before[key]) !== JSON.stringify(after[key]),
    ),
  );
