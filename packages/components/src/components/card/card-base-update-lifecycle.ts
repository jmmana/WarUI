import { willUpdate, updated } from './card-theme-expansion.js';
import { getCardHost } from './card-host.js';
import { CardThemeTokensBase } from './card-base-theme-tokens.js';
import { handleFailure } from './card-content-phase-tabs.js';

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
      handleFailure(getCardHost(this), 'render', error);
    }
  }

  protected override updated(changed: Map<PropertyKey, unknown>): void {
    updated(getCardHost(this), changed);
  }
}
