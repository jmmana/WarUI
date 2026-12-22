import type { DividerBox } from './stack-types.js';
import type { Preset } from './stack-shared.js';
import type { WarStack } from './war-stack.js';

/** Private members of WarStack that the split behavior classes reach through the host view. */
export interface StackInternals {
  stopObserving: (() => void) | undefined;
  readonly disposables: Set<() => void>;
  containerWidth: number | null;
  observedBasis: string;
  layoutObserver: ResizeObserver | null;
  measureDividers: () => void;
  visibleItems: () => HTMLElement[];
  refreshItems: (notify?: boolean) => void;
  syncContainer: () => void;
  markDividers: () => void;
  syncLayoutObserver: () => void;
  localeStamp: number;
  readonly onKeydown: (event: KeyboardEvent) => void;
  syncThemeAttributes: () => void;
  windowWidth: number;
  ancestorElements: () => Element[];
  renderedDividers: () => { box: DividerBox | undefined; hidden: boolean; }[];
  explicit: Set<string>;
  dividerBoxes: DividerBox[];
  itemCount: number;
  preset: <T>(name: keyof Preset, value: T) => T;
  effectiveWidth: () => number;
  hasOwnGap: () => boolean;
  gapValue: (gap: string, explicit: boolean) => string;
  paddingValue: (axis: "inline" | "block") => string;
  radiusValue: () => string;
  hasSlotted: (name: string) => boolean;
  ready: boolean;
}

/** The public surface of WarStack plus its private members. */
export type StackHost = Pick<WarStack, keyof WarStack> & StackInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getStackHost(element: unknown): StackHost {
  return element as StackHost;
}
