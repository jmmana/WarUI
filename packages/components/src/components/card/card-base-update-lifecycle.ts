import { willUpdate, updated, prepare } from './card-theme-expansion.js';
import { afterUpdate, prepareReliability } from './card-reliability-animation.js';
import { getCardHost } from './card-host.js';
import { updateReliability, canAnimate, expandRendered, animateBody, cancelAnimation, finishWork } from './card-reliability-animation.js';
import { syncContentPhase, setPhase } from './card-content-phase-tabs.js';
import { CardThemeTokensBase } from './card-base-theme-tokens.js';

/** Holds the update hooks, reliability preparing, expand animation and content phase handling of the card. */
export class CardUpdateLifecycleBase extends CardThemeTokensBase {
  protected override willUpdate(changed: Map<PropertyKey, unknown>): void {
    willUpdate(getCardHost(this), changed);
  }

  protected override update(changed: Map<PropertyKey, unknown>): void {
    this.stats.updates += 1;
    try {
      super.update(changed);
    } catch (error) {
      getCardHost(this).fail('render', error);
    }
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    updated(getCardHost(this), changed);
  }

  protected prepare(changed: Map<PropertyKey, unknown>): void {
    prepare(getCardHost(this), changed);
  }

  protected afterUpdate(changed: Map<PropertyKey, unknown>): void {
    afterUpdate(getCardHost(this), changed);
  }

  protected prepareReliability(changed: Map<PropertyKey, unknown>): void {
    prepareReliability(getCardHost(this), changed);
  }

  protected updateReliability(changed: Map<PropertyKey, unknown>): void {
    updateReliability(getCardHost(this), changed);
  }

  protected canAnimate(): boolean {
    return canAnimate(getCardHost(this));
  }

  /** The new `expanded` is rendered: animate the body in the next frame (batched with other cards) or finish at once. */
  protected expandRendered(): void {
    expandRendered(getCardHost(this));
  }

  protected animateBody(
    body: HTMLElement,
    expanding: boolean,
    measured: { current: number; full: number },
  ): void {
    animateBody(getCardHost(this), body, expanding, measured);
  }

  /** Stops a running body animation without leaving callbacks behind. */
  protected cancelAnimation(): void {
    cancelAnimation(getCardHost(this));
  }

  /** The expand or collapse is over: free the queue slot and report the metrics. */
  protected finishWork(animated: boolean): void {
    finishWork(getCardHost(this), animated);
  }

  protected syncContentPhase(): void {
    syncContentPhase(getCardHost(this));
  }

  protected setPhase(phase: 'ready' | 'deferred'): void {
    setPhase(getCardHost(this), phase);
  }
}
