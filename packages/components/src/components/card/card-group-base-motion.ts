import { enumOr } from '../../base/variants.js';
import { getCardGroupHost } from './card-group-host.js';
import {
  STAGGER_MODES,
  staggerDelays,
  type GroupCard,
  loadState,
  SELECTION_MODES,
  saveState,
} from './card-group.js';
import { getCount } from './war-card-group-helpers.js';
import { CardGroupEventsBase } from './card-group-base-events.js';

/** Holds the focus recovery, entrance animation, restore and save handling of the card group. */
export class CardGroupMotionBase extends CardGroupEventsBase {
  // Empty state focus

  protected focusRecovery(): void {
    const slot =
      this.renderRoot.querySelector<HTMLSlotElement>('slot[name="empty"]');
    const assigned = slot?.assignedElements({ flatten: true }) ?? [];
    const selector = 'button, a[href], input, select, textarea, [tabindex]';
    for (const element of assigned) {
      const target = element.matches(selector)
        ? element
        : element.querySelector<HTMLElement>(selector);
      if (target instanceof HTMLElement) return target.focus();
    }
    this.renderRoot.querySelector<HTMLElement>('[part~="clear"]')?.focus();
  }

  // Stagger

  protected staggerMode(): 'none' | 'enter' | 'exit' | 'both' {
    const raw = String(this.stagger ?? '');
    if (raw === '' && this.hasAttribute('stagger')) return 'both';
    if (raw === 'true') return 'both';
    return enumOr(raw, STAGGER_MODES, 'none');
  }

  protected playEntrance(matched: HTMLElement[]): void {
    const fresh = matched.filter((card) => !this.shown.has(card));
    this.shown = new Set(matched);
    const first = !this.mounted;
    this.mounted = true;
    if (fresh.length && this.staggerMode() !== 'none')
      void this.play('enter', fresh);
    if (first)
      this.lastSelection = getCardGroupHost(this)
        .selectedIds(getCardGroupHost(this).cards())
        .join(' ');
  }

  protected cancelPlay(): void {
    for (const animation of this.running) animation.cancel();
    this.running = [];
  }

  protected async play(
    phase: 'enter' | 'exit',
    cards: HTMLElement[],
  ): Promise<void> {
    this.cancelPlay();
    const mode = this.staggerMode();
    const delays = staggerDelays(cards.length, getCount(this.staggerDelay, 60));
    const skipped =
      mode !== 'both' && mode !== phase
        ? 'disabled'
        : cards.length === 0
          ? 'empty'
          : getCardGroupHost(this).reduceMotion()
            ? 'reduced-motion'
            : typeof cards[0]?.animate !== 'function'
              ? 'unsupported'
              : '';
    this.emit('group-stagger', {
      phase,
      count: cards.length,
      delays: skipped ? [] : delays,
      skipped,
    });
    if (skipped) return;
    const frames: Keyframe[] = [
      { opacity: 0, transform: 'translateY(8px)' },
      { opacity: 1, transform: 'none' },
    ];
    if (phase === 'exit') frames.reverse();
    const animations = cards.map((card, index) =>
      card.animate(frames, {
        duration: 240,
        delay: delays[index] ?? 0,
        easing: 'ease-out',
        fill: phase === 'enter' ? 'backwards' : 'forwards',
      }),
    );
    this.running = animations;
    await Promise.allSettled(animations.map((animation) => animation.finished));
  }

  // Persistence

  protected restore(cards: GroupCard[]): void {
    if (
      !this.persistState ||
      !this.storageKey ||
      this.restored ||
      cards.length === 0
    )
      return;
    this.restored = true;
    const state = loadState(
      getCardGroupHost(this).storageOf(),
      this.storageKey,
    );
    if (!state) return;
    const mode = enumOr(this.selectionMode, SELECTION_MODES, 'none');
    if (mode !== 'none') {
      const chosen = new Set(
        mode === 'single' ? state.selected.slice(0, 1) : state.selected,
      );
      for (const card of cards)
        if (card.id && card.selectable !== undefined)
          card.selected = chosen.has(card.id);
    }
    if (!this.controlled) {
      const present = new Set(cards.map((card) => card.id));
      const known = state.expanded.filter((id) => present.has(id));
      this.explicit = true;
      this.fromUser = true;
      this.expandedId = (this.exclusiveExpand ? known.slice(0, 1) : known).join(
        ' ',
      );
    }
    this.emit('group-persist', { action: 'restore', key: this.storageKey });
  }

  protected save(): void {
    if (!this.persistState || !this.storageKey) return;
    const cards = getCardGroupHost(this).cards();
    const ok = saveState(getCardGroupHost(this).storageOf(), this.storageKey, {
      expanded: cards
        .filter((card) => card.expanded && card.id)
        .map((card) => card.id),
      selected: getCardGroupHost(this).selectedIds(cards),
    });
    this.emit('group-persist', {
      action: ok ? 'save' : 'error',
      key: this.storageKey,
    });
  }
}
