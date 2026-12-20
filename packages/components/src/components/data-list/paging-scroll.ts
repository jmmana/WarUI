// ------------------------------------------------------------ scroll state

export interface WarDataListScrollState {
  version: 1;
  /** Key of the first visible item, used to survive reordering. */
  anchorKey?: string | number;
  anchorIndex: number;
  /** Pixels between the anchor's top and the viewport top. */
  anchorOffset: number;
  scrollTop: number;
  page?: number;
}


export function serializeScrollState(
  state: Omit<WarDataListScrollState, 'version'>,
): string {
  return JSON.stringify({ version: 1, ...state });
}


export function parseScrollState(
  text: string | null | undefined,
): WarDataListScrollState | undefined {
  if (!text) return undefined;
  try {
    const value = JSON.parse(text) as Partial<WarDataListScrollState>;
    if (value?.version !== 1 || typeof value.scrollTop !== 'number')
      return undefined;
    return {
      version: 1,
      anchorKey: value.anchorKey,
      anchorIndex: Number(value.anchorIndex) || 0,
      anchorOffset: Number(value.anchorOffset) || 0,
      scrollTop: value.scrollTop,
      page: typeof value.page === 'number' ? value.page : undefined,
    };
  } catch {
    return undefined;
  }
}


/** Where to scroll to restore a state, preferring the anchor key over the raw offset. */
export function restoreTarget(
  state: WarDataListScrollState,
  offsets: Float64Array,
  keys: readonly (string | number)[],
): number {
  const found =
    state.anchorKey === undefined ? -1 : keys.indexOf(state.anchorKey);
  if (found >= 0) return Math.max(0, offsets[found]! + state.anchorOffset);
  return Math.max(0, Math.min(state.scrollTop, offsets[offsets.length - 1]!));
}


// ------------------------------------------------------ bottom / following

export function isAtBottom(
  scrollTop: number,
  viewportHeight: number,
  totalHeight: number,
  threshold = 1,
): boolean {
  return totalHeight - (scrollTop + viewportHeight) <= threshold;
}


export interface WarDataListFollowDecision {
  scroll: boolean;
  unseen: number;
}


/** Decides whether new items should pull the viewport down or raise the unseen counter. */
export function followDecision(
  wasAtBottom: boolean,
  added: number,
  unseen: number,
  follow: 'auto' | 'smooth' | false,
): WarDataListFollowDecision {
  if (added <= 0) return { scroll: false, unseen };
  if (follow && wasAtBottom) return { scroll: true, unseen: 0 };
  return { scroll: false, unseen: unseen + added };
}


/** Pixels to add to scrollTop so prepended items do not move what the user sees. */
export function prependCompensation(
  addedHeight: number,
  scrollTop: number,
): number {
  return scrollTop + Math.max(0, addedHeight);
}
