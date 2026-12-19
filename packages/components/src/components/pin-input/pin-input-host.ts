import type { TemplateResult } from 'lit';
import { LocalizeController } from '../../controllers/localize-controller.js';
import type { PinRules } from './pin-input-model.js';
import { LiveRegionController } from '../../controllers/live-region.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarPinInput } from './war-pin-input.js';

/** Every private member the chain classes of the pin-input share. */
export interface PinInputHostInternals {
  readonly internals: ElementInternals | undefined;
  chars: string[];
  count: number;
  disabledByForm: boolean;
  cells: HTMLInputElement[];
  stop: number;
  syncInputs: () => void;
  readonly log: string[];
  used: number;
  resendLeft: number;
  startTimer: () => void;
  gate: boolean;
  expiresLeft: number;
  stopTimer: (() => void) | undefined;
  lastError: string | undefined;
  allSelected: boolean;
  past: string[];
  future: string[];
  focusCell: (index: number) => void;
  readonly localize: LocalizeController;
  interact: (action: string) => void;
  runComplete: (value: string) => Promise<void>;
  rules: PinRules;
  commit: (next: string[], focusIndex: number) => void;
  composing: boolean;
  locked: boolean;
  display: (index: number) => string;
  typeAt: (index: number, input: string) => void;
  reject: () => void;
  single: boolean;
  setCode: (text: string) => void;
  reach: number;
  boxDisabled: (index: number) => boolean;
  masked: boolean;
  changeLog: { filled: number; state: string; }[];
  t: (key: string, values?: Readonly<Record<string, string | number>> | undefined) => string;
  readonly live: LiveRegionController;
  idText: (ids: string | null) => string;
  tooltipOpen: boolean;
  pasteFromClipboard: () => Promise<void>;
  renders: number;
  keyboard: string;
  readonly handleCellInput: (event: Event, index: number) => void;
  readonly handleKeydown: (event: KeyboardEvent, index: number) => void;
  readonly handleFocus: (event: FocusEvent, index: number) => void;
  readonly handlePaste: (event: ClipboardEvent) => void;
  readonly handleCopy: (event: ClipboardEvent) => void;
  readonly handleDrag: (event: DragEvent) => void;
  readonly handleCompositionEnd: (event: Event, index: number) => void;
  accessibleName: string;
  readonly handleSingleInput: (event: Event) => void;
  expiryText: string;
  glyph: string | undefined;
  shaking: boolean;
  readonly handleFocusOut: (event: FocusEvent) => void;
  renderAssist: () => TemplateResult<1>;
  unsubscribeMessages: (() => void) | undefined;
  endTimer: () => void;
  shakeTimer: number | undefined;
  trackChange: () => void;
  syncStates: () => void;
  renderStart: number;
  lastLocale: string | undefined;
  applyPattern: () => void;
}

/** The element with its private members visible to the base classes. */
export type PinInputHost = Pick<WarPinInput, keyof WarPinInput> & PinInputHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getPinInputHost(element: WarElement): PinInputHost {
  return element as unknown as PinInputHost;
}
