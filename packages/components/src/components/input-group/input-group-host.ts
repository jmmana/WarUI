import type {
  WarInputGroupSource,
  WarInputGroupChangeDetail,
} from './input-group-types.js';
import type {
  WarInputGroupValues,
  WarInputGroupPart,
  WarInputGroupSuggestion,
  WarInputGroupToggle,
} from './input-group-model.js';
import type { TemplateResult } from 'lit';
import type { WarInputGroup } from './war-input-group.js';

/** Private members of WarInputGroup that the split behavior classes reach through the host view. */
export interface InputGroupInternals {
  isTouched: boolean;
  write: (part: string, value: string) => void;
  fire: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  detail: (
    part: string,
    source: WarInputGroupSource,
    values?: WarInputGroupValues,
  ) => WarInputGroupChangeDetail;
  outcome: '' | 'done' | 'failed' | 'copied';
  undoStack: WarInputGroupValues[];
  redoStack: WarInputGroupValues[];
  changes: string[];
  text: (key: string, values?: Record<string, string | number>) => string;
  save: () => void;
  partValue: (part: WarInputGroupPart) => string;
  move: (step: number) => void;
  suggest: (query: string) => Promise<void>;
  control: (part?: string | undefined) => HTMLInputElement | null;
  queued: string[];
  announcement: string;
  open: '' | 'menu' | 'suggest' | 'confirm';
  readonly internals: ElementInternals;
  options_: readonly WarInputGroupSuggestion[];
  active: number;
  pick: (item: WarInputGroupSuggestion) => void;
  pending: string;
  requestId: number;
  recentValues: string[];
  hint: (action: string, label: string) => string;
  combo: (action: string) => string | undefined;
  onPartInput: (part: WarInputGroupPart, target: HTMLInputElement) => void;
  onPartChange: (part: WarInputGroupPart) => void;
  revealed: boolean;
  button: (
    action: string,
    label: string,
    content: unknown,
    options?: {
      onClick?: (() => void) | undefined;
      primary?: boolean | undefined;
      pressed?: boolean | undefined;
      expanded?: boolean | undefined;
      disabled?: boolean | undefined;
    },
  ) => TemplateResult;
  toggle: (toggle: WarInputGroupToggle) => void;
  lastMenu: string;
  chooseMenu: (id: string) => void;
  matches_: number;
  language: string;
  renderPopup: () => unknown;
  renderExtra: () => unknown;
  onKeydown: (event: KeyboardEvent) => void;
  renderIcon: (side: 'start' | 'end', icon: string) => unknown;
  renderAddons: (side: 'start' | 'end') => unknown;
  renderPart: (
    part: WarInputGroupPart,
    index: number,
    errors: WarInputGroupValues,
  ) => TemplateResult;
  renderButtons: () => unknown;
  onShortcut: (event: KeyboardEvent) => void;
  timer: number | undefined;
  announceTimer: number | undefined;
  restore: () => void;
  retried: string;
  narrow: boolean;
  data: WarInputGroupValues;
  initial: WarInputGroupValues;
  renders: number;
  syncForm: () => void;
  renderView: () => TemplateResult;
  lastRenderMs: number;
}

/** The public surface of WarInputGroup plus its private members. */
export type InputGroupHost = Pick<WarInputGroup, keyof WarInputGroup> &
  InputGroupInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getInputGroupHost(element: unknown): InputGroupHost {
  return element as InputGroupHost;
}
