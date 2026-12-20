import { CardStaticApiBase } from './card-base-static-api.js';
import { syncView, syncContent, handleContentLoad, handleContentError, getRetriesFor, getMessageOf, handleFailure, handleRetry, emitContentError, getFailed, getFallbackRegion } from './card-content-phase-tabs.js';
import { getCardHost } from './card-host.js';
import { devWarn } from '../../base/dev-warn.js';
import type { TemplateResult } from 'lit';
import { CardUpdateLifecycleBase } from './card-base-update-lifecycle.js';

/** Holds the view and content syncing, load errors, retry and fallback handling of the card. */
export class CardContentLoadingBase extends CardUpdateLifecycleBase {
  /** Watches the viewport while lazy content waits (or may be released again). */
  protected syncView(): void {
    syncView(getCardHost(this));
  }

  protected syncContent(changed: Map<PropertyKey, unknown>): void {
    syncContent(getCardHost(this), changed);
  }

  protected readonly onContentLoad = (event: Event): void =>
    handleContentLoad(getCardHost(this), event);

  protected readonly onContentError = (event: Event): void =>
    handleContentError(getCardHost(this), event);

  /** Tells the handlers and listeners about a fault; never throws. */
  protected report(
    source: 'render' | 'content' | 'media' | 'animation',
    error: unknown,
  ): void {
    this.faultCount += 1;
    const info = { source, count: this.faultCount };
    const handlers = [
      this.errorHandler,
      ...CardStaticApiBase.errorListeners,
    ].filter((handler) => typeof handler === 'function');
    for (const handler of handlers) {
      try {
        handler(error, info);
      } catch (thrown) {
        devWarn(
          'war-card',
          `error handler threw: ${String(thrown)}`,
          this.loud,
        );
      }
    }
    if (handlers.length === 0) {
      // Nobody listens: a fault must not vanish, even outside development mode (once per message).
      const key = `${source}:${this.messageOf(error)}`;
      if (!this.logged.has(key)) {
        this.logged.add(key);
        console.error(`[war-card] ${source} fault: ${this.messageOf(error)}`);
      }
    }
    devWarn('war-card', `${source} fault: ${this.messageOf(error)}`, this.loud);
    this.emit('content-error', {
      source,
      message: this.messageOf(error),
      count: this.faultCount,
      recoverable: this.retriesFor(error) < 3,
    });
  }

  /** Retries used so far by this error; a repeating error is never retryable again after three, whatever succeeded in between. */
  protected retriesFor(error: unknown): number {
    return getRetriesFor(getCardHost(this), error);
  }

  protected messageOf(error: unknown): string {
    return getMessageOf(getCardHost(this), error);
  }

  /** A fault that replaces content: reported once, repeated faults while it is shown are only counted. */
  protected fail(source: 'render' | 'content', error: unknown): void {
    handleFailure(getCardHost(this), source, error);
  }

  /** Shows the content again after a fault. Gives up on an error that has failed three retries, even if updates succeeded in between. */
  retry(): void {
    handleRetry(getCardHost(this));
  }

  /** Lets slotted components report a failure: the body shows the fallback and the handlers are told. */
  reportContentError(error: unknown): void {
    emitContentError(getCardHost(this), error);
  }

  /** Whether the card currently shows the error fallback. */
  get failed(): boolean {
    return getFailed(getCardHost(this));
  }

  protected fallbackRegion(): TemplateResult {
    return getFallbackRegion(getCardHost(this));
  }
}
