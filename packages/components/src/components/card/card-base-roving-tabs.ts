import { applyTab, activateCard, navigate } from './card-content-phase-tabs.js';
import { getCardHost, getCardElement } from './card-host.js';
import { groupOf } from './card-interaction.js';
import { rtl } from './card-announce-format-menu.js';
import type { WarCard } from './war-card.js';
import { CardContentLoadingBase } from './card-base-content-loading.js';

/** Holds the tab syncing, roving focus, activation and navigation handling of the card. */
export class CardRovingTabsBase extends CardContentLoadingBase {
  protected applyTab(): void {
    applyTab(getCardHost(this));
  }

  protected rovers(): WarCard[] {
    return groupOf(getCardElement(this)).filter(
      (peer) =>
        peer.rovingTabindex &&
        peer.actionable &&
        !peer.disabled &&
        peer.visible,
    );
  }

  protected isTabStop(): boolean {
    const list = this.rovers();
    return (
      (list.find((peer) => peer.current) ??
        list.find((peer) => peer.selected) ??
        list[0]) === getCardElement(this)
    );
  }

  protected refreshGroup(): void {
    this.peers = groupOf(getCardElement(this));
    for (const peer of this.peers) peer.applyTab();
  }

  protected rove(event: KeyboardEvent): void {
    if (!this.rovingTabindex || event.ctrlKey || event.metaKey || event.altKey)
      return;
    const rtl = getCardHost(this).rtl();
    const horizontal = this.orientation !== 'vertical';
    const vertical = this.orientation !== 'horizontal';
    let step = 0;
    let edge = '';
    switch (event.key) {
      case 'ArrowRight':
        if (horizontal) step = rtl ? -1 : 1;
        break;
      case 'ArrowLeft':
        if (horizontal) step = rtl ? 1 : -1;
        break;
      case 'ArrowDown':
        if (vertical) step = 1;
        break;
      case 'ArrowUp':
        if (vertical) step = -1;
        break;
      case 'Home':
        edge = 'first';
        break;
      case 'End':
        edge = 'last';
        break;
    }
    if (!step && !edge) return;
    const list = this.rovers();
    const index = list.indexOf(getCardElement(this));
    if (index < 0) return;
    event.preventDefault();
    const next =
      edge === 'first'
        ? list[0]
        : edge === 'last'
          ? list[list.length - 1]
          : list[(index + step + list.length) % list.length];
    if (!next || next === getCardElement(this)) return;
    this.composition.defer(() => next.focus());
    if (next.selectable && next.name) getCardHost(next).userSelect(true);
  }

  protected activateCard(
    source: 'pointer' | 'keyboard',
    newTab: boolean,
  ): void {
    activateCard(getCardHost(this), source, newTab);
  }

  /** Navigates to a link card's URL; separated so applications and tests can intercept it. */
  protected navigate(url: string, newTab: boolean): void {
    navigate(getCardHost(this), url, newTab);
  }
}
