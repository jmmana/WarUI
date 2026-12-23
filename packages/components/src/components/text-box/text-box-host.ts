import type { ControlledAnswer } from '../../base/controlled-answer.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarTextBox } from './war-text-box.js';
import type { PropertyValues } from 'lit';
import type { WarTextBoxMetrics } from './text-box-multiline.js';
import { LocalizeController } from '../../controllers/localize-controller.js';

/** Private and protected members of WarTextBox used by the split modules. */
export interface TextBoxInternals {
  adopted: string | undefined;
  lastCount: number;
  revealed: boolean;
  copied: boolean;
  hintOpen: boolean;
  narrow: boolean;
  focused: boolean;
  observer: ResizeObserver | undefined;
  themed: string[];
  hostLabel: string | null;
  hostLabelledBy: string | null;
  hostDescribedBy: string | null;
  hostInvalid: string | null;
  showErrors: boolean;
  announcement: string;
  announceTimer: number | undefined;
  lengthSeen: number | undefined;
  history: string[];
  future: string[];
  formDisabled: boolean;
  metrics: WarTextBoxMetrics | undefined;
  frame: number;
  autofilled: boolean;
  writeFrame: number;
  delegated: string[];
  dependency: (event: Event) => void;
  listening: Node | undefined;
  localize: LocalizeController;
  internals: ElementInternals | undefined;
  uid: string;
  text: string;
  hostValue: string;
  controlled: boolean | undefined;
  assigned: boolean;
  answer: ControlledAnswer<string>;
  committed: string;
  composing: boolean;
  warnedSwitch: boolean;
  warnedName: boolean;
  reportedInvalid: boolean;
  focusLater: boolean;
  reflectStates(invalid: boolean): void;
  applyTheme(): void;
  applyAssist(): void;
  applyPartClasses(): void;
  readonly shownText: string;
  readonly maskHint: string | undefined;
  readonly customMessage: string;
  readonly blocked: boolean;
  readonly inputType: string;
  selectable(): boolean;
  write(next: string): void;
  sync(): void;
  answerWait: number;
  revertUnlessAccepted(value: string): () => void;
  edit(input: HTMLInputElement): void;
  autofillStart: (event: AnimationEvent) => void;
  shape(input: HTMLInputElement): string;
  reject(rejected: number): void;
  readonly formValue: string;
  scheduleMeasure(): void;
  commit(): void;
  handleInput: (event: Event) => void;
  compositionEnd: (event: Event) => void;
  handleKey: (event: KeyboardEvent) => void;
  readonly rewrites: boolean;
  step(redo: boolean): void;
  handleFocus: () => void;
  handlePaste: (event: ClipboardEvent) => void;
  focusFromArea: (event: Event) => void;
  handleBlur: () => void;
  willUpdate(changed: PropertyValues): void;
  adoptServerText(): void;
  referencedText(ids: string | null): string;
  readonly showsInvalid: boolean;
  updated(changed: PropertyValues): void;
  announceLength(): void;
  firstUpdated(): void;
  renderInput(id: string, name: string | null, invalid: boolean, message: string, describedBy: string): import("lit").TemplateResult<1>;
  feature<T>(name: string): T | undefined;
  renderFeature(name: string, ...args: unknown[]): unknown;
  emit<T>(name: string, detail?: T, options?: CustomEventInit<T>): boolean;
  performUpdate(): void;
  readonly direction: 'ltr' | 'rtl';
  readonly disposables: Set<() => void>;
}

/** WarTextBox as the split modules see it: public members plus TextBoxInternals. */
export type TextBoxHost = Pick<WarTextBox, keyof WarTextBox> & TextBoxInternals;

/** Gives the split modules typed access to the element's private members. */
export function getTextBoxHost(element: WarElement): TextBoxHost {
  return element as unknown as TextBoxHost;
}
