import type { PropertyValues } from 'lit';
import { getCardGroupHost } from './card-group-host.js';
import {
  type GroupCard,
  SELECTION_MODES,
  ORIENTATIONS,
  splitIds,
  matchesFilter,
  FILTER_MODES,
  sortCards,
  reorder,
} from './card-group.js';
import { enumOr } from '../../base/variants.js';
import { prefersReducedMotion } from './card-layout.js';
import { CardGroupRenderBase } from './card-group-base-render.js';

/** Holds the reconcile, selection mode, expansion, filter, sort and reorder handling of the card group. */
export class CardGroupReconcileBase extends CardGroupRenderBase {
  protected reconcile(changed: PropertyValues): void {
    const cards = getCardGroupHost(this).cards();
    const active = this.ownerDocument.activeElement;
    const hadFocus = !!active && this.contains(active);
    this.restore(cards);
    this.applyMode(cards);
    this.applyExpansion(cards, changed);
    const matched = this.applyFilter(cards);
    this.applySort(cards);
    this.lastCards = getCardGroupHost(this).cards();
    const total = this.virtual ? this.itemList().length : cards.length;
    const visible = this.virtual ? this.itemList().length : matched.length;
    const empty = !this.loading && visible === 0;
    if (empty && !this.isEmpty) {
      this.say(this.emptyText());
      if (hadFocus) this.recover = true;
    }
    this.isEmpty = empty;
    this.playEntrance(matched);
    this.emit('group-layout', { reason: 'update', total, visible });
  }

  protected applyMode(cards: GroupCard[]): void {
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    const orientation = enumOr(this.orientation, ORIENTATIONS, 'vertical');
    for (const card of cards) {
      if (mode === 'none') {
        this.auto.clear(card, 'selectable', false);
        this.auto.clear(card, 'name', '');
        if (card.selected) card.selected = false;
      } else {
        this.auto.set(card, 'selectable', true, false);
        if (mode === 'single') this.auto.set(card, 'name', this.autoName, '');
        else this.auto.clear(card, 'name', '');
      }
      this.auto.set(card, 'rovingTabindex', true, false);
      if (orientation === 'both') this.auto.clear(card, 'orientation', 'both');
      else this.auto.set(card, 'orientation', orientation, 'both');
      if (this.controlled) this.auto.set(card, 'controlled', true, false);
      else this.auto.clear(card, 'controlled', false);
    }
    if (mode === 'single')
      for (const extra of cards.filter((card) => card.selected).slice(1))
        extra.selected = false;
    const selection = this.selectedIds(cards).join(' ');
    if (selection !== this.lastSelection) {
      const first = this.lastSelection === '' && !this.mounted;
      this.lastSelection = selection;
      if (!first) {
        this.emit('group-selection-change', {
          selected: this.selectedIds(cards),
          mode,
        });
        this.save();
      }
    }
  }

  protected selectedIds(cards: GroupCard[]): string[] {
    return cards
      .filter((card) => card.selected && card.id)
      .map((card) => card.id);
  }

  protected applyExpansion(cards: GroupCard[], changed: PropertyValues): void {
    const wanted = splitIds(this.expandedId);
    const exclusive = this.exclusiveExpand;
    if (this.explicit || this.controlled) {
      const open = exclusive ? wanted.slice(0, 1) : wanted;
      for (const card of cards) {
        if (!card.collapsible || card.disabled || !card.id) continue;
        const want = open.includes(card.id);
        if (card.expanded !== want) card.expanded = want;
      }
    } else if (exclusive) {
      for (const extra of cards
        .filter((c) => c.collapsible && c.expanded)
        .slice(1))
        extra.expanded = false;
    }
    if (
      changed.has('expandedId') &&
      this.focusExpanded &&
      !this.fromUser &&
      this.mounted
    ) {
      const before = splitIds(changed.get('expandedId'));
      const opened = wanted.find((id) => !before.includes(id));
      const card = cards.find((c) => c.id === opened && !c.disabled);
      if (card)
        void card.updateComplete?.then(() => {
          (
            card.shadowRoot?.querySelector(
              '[part~="toggle"]',
            ) as HTMLElement | null
          )?.focus();
        });
    }
    this.fromUser = false;
  }

  /** Hides or dims the cards that fail the filter; returns the cards still shown as matches. */
  protected applyFilter(cards: GroupCard[]): GroupCard[] {
    const { result, text, matched, test }: { result: string; text: string; matched: GroupCard[]; test: ((card: HTMLElement) => boolean) | undefined; } = this.computeText(cards);
    if (result !== this.lastResult) {
      this.lastResult = result;
      this.emit('group-filter', {
        filter: text,
        visible: matched.length,
        total: cards.length,
      });
      if (this.announceResults && test)
        this.say(
          matched.length
            ? this.i18n.message('cardGroupResults', {
                count: matched.length,
                total: cards.length,
              })
            : this.emptyText(),
        );
    }
    return matched;
  }

  /** Computes text for applyFilter. */
  private computeText(cards: GroupCard[]) {
    const text = String(this.filter ?? '').trim();
    const test = typeof this.predicate === 'function'
      ? this.predicate
      : text
        ? (card: HTMLElement) => matchesFilter(card, text)
        : undefined;
    const dim = enumOr(this.filterMode, FILTER_MODES, 'hide') === 'dim';
    const matched: GroupCard[] = [];
    for (const card of cards) {
      let isMatch = true;
      if (test) {
        try {
          isMatch = test(card) !== false;
        } catch {
          isMatch = true;
        }
      }
      if (!isMatch && !dim) {
        if (!this.saved.has(card)) this.saved.set(card, card.visible);
        card.visible = false;
      } else if (this.saved.has(card)) {
        card.visible = this.saved.get(card) ?? true;
        this.saved.delete(card);
      }
      if (!isMatch && dim) {
        card.setAttribute('data-war-dimmed', '');
        card.setAttribute('aria-hidden', 'true');
        card.setAttribute('inert', '');
      } else if (card.hasAttribute('data-war-dimmed')) {
        card.removeAttribute('data-war-dimmed');
        card.removeAttribute('aria-hidden');
        card.removeAttribute('inert');
      }
      if (isMatch && card.visible) matched.push(card);
    }
    const result = test ? `${text}|${matched.length}|${cards.length}` : '';
    return { result, text, matched, test };
  }

  protected applySort(cards: GroupCard[]): void {
    const custom =
      typeof this.comparator === 'function' ? this.comparator : undefined;
    const key = custom ? 'custom' : String(this.sortBy ?? '').trim();
    const by = custom ?? (key || undefined);
    const present = new Set<HTMLElement>(cards);
    this.natural = this.natural.filter((card) => present.has(card));
    for (const card of cards)
      if (!this.natural.includes(card)) this.natural.push(card);
    if (!by && !this.wasSorted) this.natural = cards.slice();
    const direction = this.sortDirection === 'desc' ? 'desc' : 'asc';
    const target = by ? sortCards(this.natural, by, direction) : this.natural;
    if (cards.some((card, index) => card !== target[index]))
      this.reorderCards(cards, target);
    this.wasSorted = !!by;
    if (!by) this.natural = getCardGroupHost(this).cards();
    const config = by ? `${key}|${direction}` : '';
    const order = target.map((card) => card.id).join(' ');
    if (config !== this.lastSortKey) {
      if (by || this.lastSortKey)
        this.say(
          by
            ? this.i18n.message('cardGroupSorted', {
                key,
                direction: this.i18n.message(
                  direction === 'asc'
                    ? 'cardGroupAscending'
                    : 'cardGroupDescending',
                ),
              })
            : this.i18n.message('cardGroupSortReset'),
        );
    }
    if (config !== this.lastSortKey || (by && order !== this.lastSortOrder)) {
      this.emit('group-sort', {
        sortBy: key,
        direction,
        order: target.map((card) => card.id),
      });
    }
    this.lastSortKey = config;
    this.lastSortOrder = order;
  }

  protected reduceMotion(): boolean {
    return this.respectReducedMotion && prefersReducedMotion();
  }

  protected reorderCards(cards: GroupCard[], target: HTMLElement[]): void {
    const active = this.ownerDocument.activeElement;
    const focused = cards.find(
      (card) => card === active || card.contains(active),
    );
    const flip = this.animateSort && !this.reduceMotion();
    const before = flip
      ? new Map(cards.map((card) => [card, card.getBoundingClientRect()]))
      : undefined;
    reorder(cards, target);
    if (
      focused &&
      focused.isConnected &&
      this.ownerDocument.activeElement !== active
    )
      focused.focus({ preventScroll: true });
    if (!before) return;
    for (const card of target) {
      const from = before.get(card as GroupCard);
      if (!from || typeof card.animate !== 'function') continue;
      const to = card.getBoundingClientRect();
      const dx = from.left - to.left;
      const dy = from.top - to.top;
      if (dx || dy)
        card.animate(
          [{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }],
          { duration: 200, easing: 'ease' },
        );
    }
  }
}
