import type * as Suggest from './features/suggest.js';
import { getInputGroupHost } from './input-group-host.js';
import { WarInputGroupBaseForm } from './input-group-base-form.js';

/** Keyboard navigation and shortcuts of the input group. */
export abstract class WarInputGroupBaseKeyboard extends WarInputGroupBaseForm {
  // ---- focus and keys ------------------------------------------------------

  private controls(): HTMLElement[] {
    const list = [
      ...(this.shadowRoot?.querySelectorAll<HTMLElement>(
        '[part="group"] :is(input,select,button):not(:disabled)',
      ) ?? []),
    ];
    const order = this.focusOrder;
    if (!order) return list;
    const rank = (el: HTMLElement) => {
      const index = order.indexOf(el.dataset.part ?? el.dataset.action ?? '');
      return index < 0 ? order.length : index;
    };
    return list.sort((a, b) => rank(a) - rank(b));
  }
  private control(part?: string): HTMLInputElement | null {
    return (
      this.shadowRoot?.querySelector<HTMLInputElement>(
        part ? `[data-part="${part}"]` : '[data-part]',
      ) ?? null
    );
  }
  focusPart(part?: string): void {
    this.control(part)?.focus();
  }
  override focus(options?: FocusOptions): void {
    this.control()?.focus(options);
  }
  private move(step: number): void {
    const list = this.controls();
    const index = list.indexOf(this.shadowRoot!.activeElement as HTMLElement);
    list[index + step]?.focus();
  }
  private onKeydown(event: KeyboardEvent): void {
    const host = getInputGroupHost(this);
    const target = event.target as HTMLInputElement;
    if (this.handleSuggestKey(event)) return;
    if (event.key === 'Escape') {
      if (host.open) host.open = '';
      else if (this.clearable) this.clear();
      return;
    }
    if (this.handleTagKey(event, target)) return;
    if (this.pattern === 'otp' && event.key === 'Backspace' && !target.value) {
      event.preventDefault();
      this.move(-1);
      return;
    }
    if (this.handleArrowKey(event, target)) return;
    if (event.key === 'Enter' && target.tagName === 'INPUT') {
      if (this.actionLabel) void host.run('submit');
      else host.internals?.form?.requestSubmit();
    }
  }
  private handleSuggestKey(event: KeyboardEvent): boolean {
    const host = getInputGroupHost(this);
    if (host.open !== 'suggest' || !host.options_.length) return false;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const n = host.options_.length;
      host.active =
        (host.active + (event.key === 'ArrowDown' ? 1 : -1) + n) % n;
      return true;
    }
    if (event.key === 'Enter' && host.active >= 0) {
      event.preventDefault();
      this.feature<typeof Suggest>('suggest')?.applySuggestion(host, host.options_[host.active]!);
      return true;
    }
    return false;
  }
  private handleTagKey(
    event: KeyboardEvent,
    target: HTMLInputElement,
  ): boolean {
    const host = getInputGroupHost(this);
    if (this.pattern !== 'tags' || target.dataset.part !== 'tag') return false;
    if (event.key === 'Enter' || this.separators.includes(event.key)) {
      event.preventDefault();
      host.addTag(target.value);
      return true;
    }
    if (event.key === 'Backspace' && !target.value) {
      host.removeTag(this.tags.length - 1);
      return true;
    }
    return false;
  }
  private handleArrowKey(
    event: KeyboardEvent,
    target: HTMLInputElement,
  ): boolean {
    const rtl = this.matches(':dir(rtl)') || this.dir === 'rtl';
    const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
    const back = rtl ? 'ArrowRight' : 'ArrowLeft';
    if (
      !this.keyboardNavigation ||
      (event.key !== forward && event.key !== back)
    )
      return false;
    let atEdge = true;
    if (target.selectionStart !== null && target.selectionStart !== undefined)
      atEdge =
        event.key === forward
          ? target.selectionStart === target.value.length
          : target.selectionEnd === 0;
    if (atEdge) {
      event.preventDefault();
      this.move(event.key === forward ? 1 : -1);
    }
    return true;
  }
  private onShortcut(event: KeyboardEvent): void {
    const host = getInputGroupHost(this);
    if (this.disabled) return;
    const combo = [
      event.ctrlKey || event.metaKey ? 'ctrl' : '',
      event.altKey ? 'alt' : '',
      event.shiftKey ? 'shift' : '',
      event.key.toLowerCase(),
    ]
      .filter(Boolean)
      .join('+');
    if (this.focusShortcut === combo) {
      event.preventDefault();
      this.focusPart();
      return;
    }
    const action = this.shortcuts?.[combo];
    if (action) {
      event.preventDefault();
      void host.run(action);
    }
  }
}
