import type { WarElement } from '../../base/war-element.js';
import type { WarCard } from './war-card.js';
import type { CardHostState } from './card-host-state.js';
import type { CardHostGetters } from './card-host-getters.js';
import type { CardHostMethods } from './card-host-methods.js';

/** Private members of WarCard that the split files use. */
export interface CardInternals extends CardHostState, CardHostGetters, CardHostMethods {}

/** WarCard as the split files see it: its public members plus CardInternals. */
export type CardHost = Pick<WarCard, keyof WarCard> & CardInternals;

/** Gives the split files typed access to the element's private members. */
export function getCardHost(element: WarElement): CardHost {
  return element as unknown as CardHost;
}

/** Gives the split files the element as the full WarCard type. */
export function getCardElement(element: WarElement): WarCard {
  return element as unknown as WarCard;
}
