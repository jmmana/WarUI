import { getWorking, getBlocked } from './card-input-events.js';
import { getCardHost } from './card-host.js';
import type { WarCard } from './war-card.js';
import { CardValidationEventsBase } from './card-base-validation-events.js';

/** Holds the observer, pointer, press and focus bookkeeping state of the card. */
export class CardPointerStateBase extends CardValidationEventsBase {
  protected resizer?: ResizeObserver;

  protected lazyObserver?: IntersectionObserver;

  protected lazyTarget?: Element;

  protected lastWidth = 0;

  protected printing = false;

  protected hovered = false;

  protected focused = false;

  protected readonly started = new WeakSet<HTMLVideoElement>();

  protected dimensionVars = new Set<string>();

  protected autoTab = false;

  protected autoDrag = false;

  protected autoHidden = false;

  protected flashTimer?: ReturnType<typeof setTimeout>;

  protected selectedAt = 0;

  protected initialized = false;

  protected current = false;

  protected peers: WarCard[] = [];

  protected viaKey = false;

  protected suppressClick = false;

  protected lastActivate = -Infinity;

  protected pressTimer: ReturnType<typeof setTimeout> | undefined;

  protected pressX = 0;

  protected pressY = 0;

  protected outside?: (event: Event) => void;

  protected get working(): boolean {
    return getWorking(getCardHost(this));
  }

  protected get blocked(): boolean {
    return getBlocked(getCardHost(this));
  }
}
