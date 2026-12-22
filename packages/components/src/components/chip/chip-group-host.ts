import type { LocaleController } from '../../controllers/locale-controller.js';
import type { WarChip } from './war-chip.js';
import { type WarChipRecent, type ChipGroupRow } from './chip-group-model.js';
import type { WarChipGroup } from './war-chip-group.js';

/** Non-public members of WarChipGroup that the extracted functions use. */
export interface WarChipGroupInternals {
  activeChip: WarChip | undefined;
  canScrollEnd: boolean;
  canScrollStart: boolean;
  chipCount: number;
  defaults: {
    items: unknown[];
    value: string[];
    recent: WarChipRecent[];
  };
  readonly direction: 'ltr' | 'rtl';
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  formDisabled: boolean;
  readonly handleSlotChange: () => void;
  emitInteraction(action: string): void;
  readonly internals: ElementInternals | undefined;
  itemChips: WarChip[];
  readonly labelId: string;
  readonly language: LocaleController;
  readonly limit: number;
  pendingFocus: number | undefined;
  persistReady: boolean;
  pools: { items: Map<string, WarChip>; recent: Map<string, WarChip> };
  recentChips: WarChip[];
  resizeObserver: ResizeObserver | undefined;
  rows: ChipGroupRow[];
  readonly scroller: HTMLElement | null;
  readonly disposables: Set<() => void>;
  readonly handleChipChange: (event: Event) => void;
  readonly handleChipClick: (event: Event) => void;
  readonly handleChipPin: (event: Event) => void;
  readonly handleChipRemove: (event: Event) => void;
  readonly handleFocusin: (event: Event) => void;
  readonly handleKeydown: (event: KeyboardEvent) => void;
  readonly handleRovingKeydown: (event: KeyboardEvent) => void;
}

/** The WarChipGroup instance seen with its internals. */
export type WarChipGroupHost = Pick<WarChipGroup, keyof WarChipGroup> &
  WarChipGroupInternals;

/** Returns the instance typed with its internals. */
export function getWarChipGroupHost(model: object): WarChipGroupHost {
  return model as unknown as WarChipGroupHost;
}
