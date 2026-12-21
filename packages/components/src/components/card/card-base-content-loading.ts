import { CardStaticApiBase } from './card-base-static-api.js';
import { handleContentLoad, handleContentError, getRetriesFor, getMessageOf, handleRetry, emitContentError, getFailed } from './card-content-phase-tabs.js';
import { getCardHost } from './card-host.js';
import { devWarn } from '../../base/dev-warn.js';
import { CardUpdateLifecycleBase } from './card-base-update-lifecycle.js';
import { getLoud } from './card-input-events.js';

/** Holds the view and content syncing, load errors, retry and fallback handling of the card. */
export class CardContentLoadingBase extends CardUpdateLifecycleBase {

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
          getLoud(getCardHost(this)),
        );
      }
    }
    if (handlers.length === 0) {
      // Nobody listens: a fault must not vanish, even outside development mode (once per message).
      const key = `${source}:${getMessageOf(getCardHost(this), error)}`;
      if (!this.logged.has(key)) {
        this.logged.add(key);
        console.error(`[war-card] ${source} fault: ${getMessageOf(getCardHost(this), error)}`);
      }
    }
    devWarn('war-card', `${source} fault: ${getMessageOf(getCardHost(this), error)}`, getLoud(getCardHost(this)));
    this.emit('content-error', {
      source,
      message: getMessageOf(getCardHost(this), error),
      count: this.faultCount,
      recoverable: getRetriesFor(getCardHost(this), error) < 3,
    });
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
}
