import type { PropertyDeclarations } from 'lit';
import type { WarCard } from './war-card.js';
import { nextDeterministicId } from './card-reliability.js';
import { getCardHost } from './card-host.js';
import { CardLocalize } from './card-i18n.js';
import { CompositionGuard } from './card-format.js';
import type { CardActions } from './card-actions.js';
import { featureModule } from '../../base/features.js';
import { handlePendingShortcut } from './card-actions-pending.js';
import type { getActions } from './features/actions.js';
import { CardValidation } from './card-integration.js';
import { CardSurfacePropertiesBase } from './card-base-surface-properties.js';
import { resolveCardId, syncValidationMessages } from './card-input-events.js';

type CardActionsFeature = { getActions: typeof getActions };

let counter = 0;

/** Holds the private phase, i18n, composition, announcement, validation and hydration state of the card. */
export class CardInternalStateBase extends CardSurfacePropertiesBase {
  static override properties: PropertyDeclarations = {
    contentPhase: { state: true },
    fault: { state: true },
    closing: { state: true },
  };

  declare protected contentPhase: 'ready' | 'deferred';

  declare protected fault:
    | { source: 'render' | 'content'; message: string; recoverable: boolean }
    | undefined;

  declare protected closing: boolean;

  protected readonly i18n = new CardLocalize(this);

  protected readonly composition = new CompositionGuard(this);

  protected uid!: string;

  protected hostA11y: {
    role?: string;
    pressed?: string;
    checked?: string;
    popup?: string;
    name: string;
  } = { name: '' };

  /** Host attributes this card wrote itself, with the value written; an author's own value is never touched. */
  protected readonly autoAttrs = new Map<string, string>();

  protected focusIntent: boolean | undefined;

  protected focusWasInBody = false;

  protected announceTimer: ReturnType<typeof setTimeout> | undefined;

  protected pendingAnnouncement: string | undefined;

  protected selectedByUser = false;

  protected warnedName = false;

  /** The declarative actions, once their feature has loaded. */
  protected get actions(): CardActions | undefined {
    return featureModule<CardActionsFeature>(this, 'actions')?.getActions(
      getCardHost(this),
    );
  }

  protected readonly onActionKey = (event: KeyboardEvent): void => {
    const actions = this.actions;
    if (actions) actions.onShortcut(event);
    else handlePendingShortcut(getCardHost(this), event);
  };

  protected observer?: MutationObserver;

  protected lastValidity = '';

  protected readonly validation = new CardValidation(
    this,
    () => resolveCardId(getCardHost(this)),
    () => this.i18n.message('cardValidationInvalid'),
    () => syncValidationMessages(getCardHost(this)),
  );

  protected hydration: { expanded: boolean; mismatch: boolean } | undefined;

  constructor() {
    super();
    this.uid = (this.constructor as typeof WarCard).testMode
      ? nextDeterministicId()
      : `war-card-${++counter}`;
    this.contentPhase = 'ready';
    this.closing = false;
  }
}
