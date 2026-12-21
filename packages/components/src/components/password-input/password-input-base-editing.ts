import type { WarPasswordVisibilityDetail } from './password-input-types.js';
import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseForm } from './password-input-base-form.js';

/** Visibility, input and key handling of the password input. */
export abstract class PasswordInputBaseEditing extends PasswordInputBaseForm {
  /**
   * Changes the visibility and announces it.
   * @exception sync-public-contract: called by the public show(), hide(), clear() and generate(), which are synchronous; also by the key, toggle and hold handlers, formSubmitted, pageHidden and the template.
   */
  private setVisibility(visible: boolean): void {
    const host = getPasswordInputHost(this);
    if (host.visible === visible || (visible && host.blocked)) return;
    this.resetPreview();
    host.visible = visible;
    this.emit<WarPasswordVisibilityDetail>('visibility-change', { visible });
  }


  /** Clears the last-character preview and its timer. @exception default-path */
  private resetPreview(): void {
    const host = getPasswordInputHost(this);
    clearTimeout(host.characterTimer);
    host.lastCharacter = '';
  }


  /** Handles input events by updating the value and the preview. @exception default-path */
  private readonly handleInput = (event: InputEvent): void => {
    const host = getPasswordInputHost(this);
    if (host.blocked) return;
    const input = event.currentTarget as HTMLInputElement;
    host.notice = '';
    const previous = host.value;
    host.value = input.value;
    this.resetPreview();
    if (
      host.touch &&
      this.type === 'password' &&
      Number.isFinite(host.showLastChar) &&
      host.showLastChar > 0 &&
      event.inputType === 'insertText' &&
      !event.isComposing &&
      event.data &&
      [...event.data].length === 1 &&
      host.value === previous + event.data &&
      input.selectionStart === input.value.length
    ) {
      host.lastCharacter = event.data;
      host.characterTimer = setTimeout(
        () => this.resetPreview(),
        host.showLastChar,
      );
    }
    this.emit('input', null);
  };


  private readonly handleFieldKey = (event: KeyboardEvent): void => {
    const host = getPasswordInputHost(this);
    if (event.isComposing) return;
    const caps = event.getModifierState?.('CapsLock') ?? false;
    if (!caps) host.capsDismissed = false;
    host.capsLock = caps && !host.capsDismissed;
    if (event.type !== 'keydown') return;
    if (event.key === 'Enter' && !host.disabled && !this.locked) {
      if (host.twoStep) this.proceed();
      else {
        host.syncForm();
        host.internals?.form?.requestSubmit();
      }
    }
    if (event.key === 'Escape') {
      host.capsDismissed = caps;
      host.capsLock = false;
      this.setVisibility(false);
    }
    if (
      !event.repeat &&
      event.altKey &&
      !event.ctrlKey &&
      !event.metaKey &&
      host.revealShortcut &&
      event.key.toLowerCase() === host.revealShortcut.toLowerCase()
    ) {
      event.preventDefault();
      this.setVisibility(!host.visible);
    }
  };


  private restoreFieldFocus(): void {
    const host = getPasswordInputHost(this);
    host.restoringFocus = true;
    this.focus({ preventScroll: true });
    host.restoringFocus = false;
  }


  private readonly toggle = (): void => {
    const host = getPasswordInputHost(this);
    if (host.revealMode === 'hold') return;
    this.setVisibility(!host.visible);
    this.restoreFieldFocus();
  };


  private readonly holdKey = (event: KeyboardEvent): void => {
    const host = getPasswordInputHost(this);
    if (
      host.revealMode !== 'hold' ||
      (event.key !== ' ' && event.key !== 'Enter')
    )
      return;
    event.preventDefault();
    this.setVisibility(event.type === 'keydown');
  };


  private readonly releaseHold = (): void => {
    const host = getPasswordInputHost(this);
    if (host.revealMode === 'hold') this.setVisibility(false);
  };


  private readonly pressClear = (): void => {
    this.clear();
    this.restoreFieldFocus();
  };


  private proceed(): void {
    const host = getPasswordInputHost(this);
    if (host.blocked || this.locked || !this.checkValidity()) return;
    this.emit('continue', null);
  }


  /**
   * Blocks pasting while paste is disabled.
   * @exception sync-public-contract: the paste listener must call preventDefault in the dispatching tick.
   */
  private readonly paste = (event: Event): void => {
    const host = getPasswordInputHost(this);
    if (!host.noPaste) return;
    event.preventDefault();
    host.notice = 'passwordPasteBlocked';
    host.action('paste-blocked');
  };


  private readonly commit = (): void => {
    const host = getPasswordInputHost(this);
    if (host.whitespace === 'trim' && host.value !== host.value.trim()) {
      host.value = host.value.trim();
      host.notice = 'passwordTrimmed';
      this.emit('input', null);
    }
    host.committed();
  };


  private press(key: string): void {
    const host = getPasswordInputHost(this);
    if (host.blocked) return;
    if (key === 'shift') {
      host.shift = !host.shift;
      return;
    }
    if (key === 'backspace') host.value = [...host.value].slice(0, -1).join('');
    else if (!host.maxLength || host.value.length < host.maxLength)
      host.value += key;
    this.emit('input', null);
  }


  /** Keeps the mask scroll position in step with the input. @exception default-path */
  private readonly syncMaskScroll = (): void => {
    const input = this.renderRoot.querySelector('input');
    const mask = this.renderRoot.querySelector<HTMLElement>('.mask');
    if (input && mask) mask.scrollLeft = input.scrollLeft;
  };
}
