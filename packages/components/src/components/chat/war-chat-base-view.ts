import { getWarChatInternals, getWarChatHost } from './war-chat-internals.js';
import { getComposer } from './chat-composer-access.js';
import { getMessageElements } from './chat-keyboard.js';
import { getLogElement } from './chat-scroll.js';
import { resolveChatMotion } from './war-chat-typing-indicator.js';
import { WarChatBaseMessages } from './war-chat-base-messages.js';

/** Scroll and live-region state, and focus helpers of the chat element. */
export abstract class WarChatBaseView extends WarChatBaseMessages {
  protected get distance(): number {
    return getWarChatInternals(this).state.distance;
  }

  protected set distance(value: number) {
    if (getWarChatInternals(this).state.distance === value) return;
    getWarChatInternals(this).state.distance = value;
    this.requestUpdate();
  }

  protected get newCount(): number {
    return getWarChatInternals(this).state.newCount;
  }

  protected set newCount(value: number) {
    if (getWarChatInternals(this).state.newCount === value) return;
    getWarChatInternals(this).state.newCount = value;
    this.requestUpdate();
  }

  protected get growing(): boolean {
    return getWarChatInternals(this).state.growing;
  }

  protected set growing(value: boolean) {
    if (getWarChatInternals(this).state.growing === value) return;
    getWarChatInternals(this).state.growing = value;
    this.requestUpdate();
  }

  protected get polite(): string {
    return getWarChatInternals(this).state.polite;
  }

  protected set polite(value: string) {
    if (getWarChatInternals(this).state.polite === value) return;
    getWarChatInternals(this).state.polite = value;
    this.requestUpdate();
  }

  protected get assertive(): string {
    return getWarChatInternals(this).state.assertive;
  }

  protected set assertive(value: string) {
    if (getWarChatInternals(this).state.assertive === value) return;
    getWarChatInternals(this).state.assertive = value;
    this.requestUpdate();
  }

  /** Inserts text at the composer caret (CHAT-A05-F04). */
  insertText(text: string): boolean {
    const composer = getComposer(getWarChatHost(this)) as {
      insertText?: (t: string) => void;
    } | null;
    if (!composer?.insertText) return false;
    composer.insertText(text);
    return true;
  }

  /** Focuses the message at `index` (negative counts from the end). */
  focusMessage(index: number): boolean {
    const els = getMessageElements(getWarChatHost(this));
    const el = els.at(index) as { focusArticle?: () => void } | undefined;
    if (!el?.focusArticle) return false;
    el.focusArticle();
    return true;
  }

  /** Scrolls to the latest message and starts following again. */
  scrollToBottom(): void {
    const log = getLogElement(getWarChatHost(this));
    if (!log) return;
    const smooth = resolveChatMotion(this.motion) === 'full';
    log.scrollTo({
      top: log.scrollHeight,
      behavior: smooth ? 'smooth' : 'auto',
    });
    getWarChatInternals(this).stuck = true;
    this.newCount = 0;
    this.growing = false;
    this.distance = 0;
  }

  /** Moves focus into the composer, if one is slotted. Returns whether it exists. */
  focusComposer(): boolean {
    const composer = getComposer(getWarChatHost(this));
    composer?.focus();
    return !!composer;
  }
}
