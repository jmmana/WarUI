import type { Message } from '@warlockcode/warui-core';
import { LiveRegionController } from '../../controllers/live-region.js';
import { type WarChipColorAnalysis } from './chip-color.js';
import {
  ChipRingLog,
  type WarChipErrorState,
  type WarChipFeatureState,
  type WarChipLogEntry,
} from './chip-reliability.js';
import type { WarChipRuntimeApi } from './chip-runtime-api.js';

/** Non-public members of WarChip that the extracted functions use. */
export interface WarChipInternals {
  announceQueue: string[];
  announceTimer: unknown;
  announced: string | undefined;
  avatarFailed: boolean;
  baseline: Record<string, unknown> | undefined;
  catalog: Readonly<Record<string, Message>>;
  compact: boolean;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
  emit<T>(name: string, detail: T, options?: { cancelable?: boolean }): boolean;
  errorInfo: WarChipErrorState | undefined;
  faultCount: number;
  feature: <T>(name: string) => T | undefined;
  featureStates: Record<string, WarChipFeatureState>;
  readonly features: Map<
    string,
    {
      loader: () => Promise<unknown>;
      state: WarChipFeatureState;
      loads: number;
      promise?: Promise<void> | undefined;
      result?: unknown;
    }
  >;
  focused: boolean;
  readonly handleClick: (event: MouseEvent) => void;
  readonly handleFocusIn: () => void;
  readonly handleFocusOut: () => void;
  readonly handleKeydown: (event: KeyboardEvent) => void;
  readonly handleMenuButtonClick: () => void;
  readonly handleMenuButtonKeydown: (event: KeyboardEvent) => void;
  readonly handleMenuClick: (event: MouseEvent) => void;
  readonly handleMenuKeydown: (event: KeyboardEvent) => void;
  readonly handleOutsideClick: (event: Event) => void;
  readonly handleOutsideTooltip: (event: Event) => void;
  readonly handlePin: (event: MouseEvent) => void;
  readonly handlePointerDown: (event: PointerEvent) => void;
  readonly handlePointerEnter: () => void;
  readonly handlePointerLeave: () => void;
  readonly handleRemove: (event: MouseEvent) => void;
  hasMenuContent: boolean;
  hasSlottedTooltipContent: boolean;
  readonly heldChanges: Map<PropertyKey, unknown>;
  hovered: boolean;
  internals: ElementInternals | undefined;
  invalidCount: boolean;
  lastGoodCountText: string | undefined;
  lastGoodLabel: string | undefined;
  lastSize: { width: number; height: number } | undefined;
  live: LiveRegionController | undefined;
  loadedFor: string | undefined;
  readonly log: ChipRingLog<WarChipLogEntry>;
  readonly managedScope: Set<string>;
  menuOpen: boolean;
  partsObserved: boolean;
  partsReady: boolean;
  pendingFault: { source: string; error: unknown } | undefined;
  pendingRemoval: boolean;
  removeTimer: unknown;
  resolvedColor: WarChipColorAnalysis | undefined;
  readonly stats: {
    renders: number;
    totalMs: number;
    lastMs: number;
    maxMs: number;
    overBudget: number;
    layoutReads: number;
  };
  stopSize: (() => void) | undefined;
  stopVisible: (() => void) | undefined;
  tooltipDismissed: boolean;
  tooltipOpen: boolean;
  tooltipPlacement: 'bottom' | 'top';
  tooltipTimer: unknown;
  touchTooltipOpen: boolean;
  readonly uid: number;
  readonly warnings: ChipRingLog<string>;
  wasInvalid: boolean | undefined;
}

/** The chip instance seen with its internals. */
export type WarChipHost = Pick<WarChipRuntimeApi, keyof WarChipRuntimeApi> &
  WarChipInternals;

/** Returns the instance typed with its internals. */
export function getWarChipHost(model: object): WarChipHost {
  return model as unknown as WarChipHost;
}
