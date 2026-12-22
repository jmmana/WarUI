import type { LocaleController } from '../../controllers/locale-controller.js';
import type { WarChip } from './war-chip.js';
import { type ChipInputItem } from './chip-input-model.js';
import type { WarChipInput } from './war-chip-input.js';

/** Non-public members of WarChipInput that the extracted functions use. */
export interface WarChipInputInternals {
  activeIndex: number;
  afterRender: (() => void) | undefined;
  announce(message: string): void;
  announcement: string;
  busy: boolean;
  chipFor(id: number): WarChip | null;
  composing: boolean;
  controller: AbortController | undefined;
  readonly direction: 'ltr' | 'rtl';
  draft: string;
  readonly language: LocaleController;
  dragId: number | undefined;
  editingId: number | undefined;
  emit: <T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean | undefined },
  ) => boolean;
  readonly handleChipClick: (event: Event) => void;
  readonly handleChipKeydown: (event: KeyboardEvent) => void;
  readonly handleChipRemove: (event: Event) => void;
  readonly handleEditKeydown: (event: KeyboardEvent) => void;
  readonly handleInput: (event: Event) => void;
  readonly handleKeydown: (event: KeyboardEvent) => void;
  readonly handlePaste: (event: ClipboardEvent) => void;
  idOf(event: Event): number;
  readonly input: HTMLInputElement | null;
  items: ChipInputItem[];
  readonly limit: number;
  listOpen: boolean;
  readonly locked: boolean;
  nextId: number;
  notice: string;
  options: string[];
  suggestionRun: number;
  syncedValue: string[] | undefined;
  readonly uid: string;
}

/** The WarChipInput instance seen with its internals. */
export type WarChipInputHost = Pick<WarChipInput, keyof WarChipInput> &
  WarChipInputInternals;

/** Returns the instance typed with its internals. */
export function getWarChipInputHost(model: WarChipInput): WarChipInputHost {
  return model as unknown as WarChipInputHost;
}
