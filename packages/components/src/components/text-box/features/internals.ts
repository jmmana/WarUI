import type { LocalizeController } from '../../../controllers/localize-controller.js';

/**
 * Members of WarTextBox that stay private to applications but are shared with
 * its feature modules. Features cast the host: `host as unknown as TextBoxInternals`.
 */
export interface TextBoxInternals {
  text: string;
  composing: boolean;
  focused: boolean;
  revealed: boolean;
  copied: boolean;
  autofilled: boolean;
  showErrors: boolean;
  readonly blocked: boolean;
  readonly inputType: string;
  readonly localize: LocalizeController;
  emit<T>(
    name: string,
    detail: T,
    options?: { cancelable?: boolean },
  ): boolean;
  sync(): void;
  edit(input: HTMLInputElement): void;
  write(next: string): void;
  commit(): void;
  requestUpdate(): void;
  readonly autofillStart: (event: AnimationEvent) => void;
  readonly handleInput: (event: Event) => void;
  readonly handleFocus: () => void;
  readonly handlePaste: (event: ClipboardEvent) => void;
  readonly handleKey: (event: KeyboardEvent) => void;
  readonly handleBlur: () => void;
  readonly compositionEnd: (event: Event) => void;
}
