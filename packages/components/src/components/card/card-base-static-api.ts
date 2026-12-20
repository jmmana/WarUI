import { getCardHost } from './card-host.js';
import { registerMessages } from '../../base/messages.js';
import { en as cardEnglish } from '@warlockcode/warui-core/i18n/messages/card';
import { defineFeatures } from '../../base/features.js';
import type { CSSResultGroup } from 'lit';
import { WarElement } from '../../base/war-element.js';
import { surfaceStyles } from './card-surface.js';
import { interactionStyles } from './card-interaction.js';
import { actionStyles } from './card-actions.js';
import { accessibilityStyles } from './card-a11y.js';
import { CARD_CORE_STYLES } from './card-styles-host-validation.js';
import { CARD_LAYOUT_STYLES } from './card-styles-layout.js';
import {
  cardScheduler,
  cardClock,
  missingApis,
  resetCapabilities,
  resetCardIds,
  findByTestId,
} from './card-reliability.js';
import { devWarn, isDevMode } from '../../base/dev-warn.js';
import type { WarCard } from './war-card.js';

registerMessages('card', 'en', cardEnglish);

/** Holds the static API, shared statics, features, styles and internals of the card. */
export class CardStaticApiBase extends WarElement {
  protected static dragSource: WarCard | undefined;

  protected static playing: WarCard | undefined;

  protected static stamp = 0;

  protected static readonly errorListeners = new Set<
    (error: unknown, info: { source: string; count: number }) => void
  >();

  protected static readonly connectedCards = new Set<WarCard>();

  /** Makes the host labellable so a native `<label for>` can target it. */
  static formAssociated = true;

  /** Loaded when one of their properties is set; `card/full` loads all. */
  static override features = defineFeatures({
    unstyled: {
      props: { unstyled: false },
      load: () => import('./features/unstyled.js'),
    },
  });

  static override styles: CSSResultGroup = [
    WarElement.styles,
    surfaceStyles,
    interactionStyles,
    actionStyles,
    accessibilityStyles,
    CARD_CORE_STYLES,
    CARD_LAYOUT_STYLES,
  ];

  /** Prints the accessibility warnings of this class in the console (also on with `setDevMode(true)`). */
  static development = false;

  /** Switches the token inspector off (for example in production builds): `inspectTokens()` then returns an empty list. */
  static inspectorEnabled = true;

  /**
   * Test-only: every card of the page is deterministic (no animation, sequential ids, frozen time).
   * Do not enable it in production.
   */
  static testMode = false;

  /** Leaves out the test ids the card generates on its internal parts and actions, for production builds. The author's own host `data-testid` is never touched. */
  static stripTestIds = false;

  /** Reports metrics for every card, not only those with `metrics`. */
  static metricsEnabled = false;

  protected static singleListener:
    | ((error: unknown, info: { source: string; count: number }) => void)
    | undefined;

  /** Adds a listener called with `(error, info)` for a fault of any card. */
  static addErrorListener(
    listener: (error: unknown, info: { source: string; count: number }) => void,
  ): void {
    this.errorListeners.add(listener);
  }

  /** Removes a listener added with `addErrorListener`. */
  static removeErrorListener(
    listener: (error: unknown, info: { source: string; count: number }) => void,
  ): void {
    this.errorListeners.delete(listener);
  }

  /** Cards waiting for an expand slot, in order. */
  static get expandQueue(): readonly WarCard[] {
    return cardScheduler.waiting as readonly WarCard[];
  }

  /** Test-only: the scheduler shared by all cards (statistics, `frame` hook for tests). */
  static get scheduling(): typeof cardScheduler {
    return cardScheduler;
  }

  /** Test-only: the clock behind metrics and double-activate; `freeze()` it in tests. */
  static get clock(): typeof cardClock {
    return cardClock;
  }

  /** Browser APIs found missing or unusable so far. */
  static get degraded(): string[] {
    return missingApis();
  }

  /** Checks the browser APIs again, for example after a polyfill loaded; cards use what is now available. */
  static refreshCapabilities(): void {
    resetCapabilities();
    for (const card of this.connectedCards) getCardHost(card).recheckApis();
  }

  /** Restarts the sequence of deterministic ids. */
  static resetIds(): void {
    resetCardIds();
  }

  /** Puts every global switch of this area back to its default (for test suites). */
  static resetReliability(): void {
    this.testMode = false;
    this.stripTestIds = false;
    this.metricsEnabled = false;
    this.singleListener = undefined;
    this.errorListeners.clear();
    for (const card of this.connectedCards) {
      getCardHost(card).holding = false;
      getCardHost(card).requeueExpand = false;
      card.toggleAttribute('data-queued', false);
    }
    cardScheduler.reset();
    cardClock.reset();
    resetCapabilities();
    resetCardIds();
  }

  /** Every card with the test id `id` below `root`, including those inside open shadow roots. */
  static findAll(id: string, root: ParentNode = document): WarCard[] {
    return findByTestId(root, id).filter(
      (element): element is WarCard => element instanceof this,
    );
  }

  /** The first card with the test id `id`; warns in development when the id is not unique. */
  static find(id: string, root: ParentNode = document): WarCard | undefined {
    const all = this.findAll(id, root);
    if (all.length > 1)
      devWarn(
        'war-card',
        `test id "${id}" is used by ${all.length} cards.`,
        this.development || isDevMode(),
      );
    return all[0];
  }

  readonly internals =
    typeof this.attachInternals === 'function'
      ? this.attachInternals()
      : undefined;
}
