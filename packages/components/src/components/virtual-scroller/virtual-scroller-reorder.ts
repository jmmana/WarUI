import type { WarVirtualScroller } from './war-virtual-scroller.js';
import { html, nothing } from 'lit';
import { VirtualScrollerDrag } from './virtual-scroller-drag.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Keyboard reorder and interaction state. */
export abstract class VirtualScrollerReorder extends VirtualScrollerDrag {
  protected say(
    key: string,
    fallback: string,
    values: Record<string, number>,
  ): void {
    let text = this.messages?.[key] ?? fallback;
    for (const [name, value] of Object.entries(values))
      text = text.split(`{${name}}`).join(String(value));
    this.speak(text, 'minimal');
  }

  /** Moves one item up or down; keys and buttons share this path. */
  protected moveItem(here: number, delta: 1 | -1, source: string): void {
    const total = this.totalItems;
    const to = Math.max(0, Math.min(total - 1, here + delta));
    if (to === here) return;
    this.finishReorder(
      [this.keyOf(here)],
      here,
      to + (to > here ? 1 : 0),
      source,
    );
    this.say('moved', 'Moved to position {position} of {count}', {
      position: to + 1,
      count: total,
    });
    this.setFocus(to);
  }

  protected renderMoveButtons(
    i: number,
  ): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.reorderable || !this.reorderButtons) return nothing;
    const label = (dir: string): string =>
      this.t(dir === 'up' ? 'moveUp' : 'moveDown', {
        position: i + 1,
        count: this.totalItems,
      });
    return html`<span class="moves" part="move-buttons"
      ><button
        type="button"
        class="move"
        data-move="up"
        ?disabled=${i === 0}
        aria-label=${label('up')}
        @click=${() => this.moveItem(i, -1, 'button')}
      >
        ▲</button
      ><button
        type="button"
        class="move"
        data-move="down"
        ?disabled=${i === this.totalItems - 1}
        aria-label=${label('down')}
        @click=${() => this.moveItem(i, 1, 'button')}
      >
        ▼
      </button></span
    >`;
  }

  protected keyboardReorder(event: KeyboardEvent, here: number): boolean {
    if (!this.reorderable) return false;
    const total = this.totalItems;
    const up = event.key === 'ArrowUp' || event.key === 'ArrowLeft';
    const down = event.key === 'ArrowDown' || event.key === 'ArrowRight';
    if (
      ((this.grabKey === 'ctrl-arrow' && event.ctrlKey) ||
        (this.grabKey === 'alt-arrow' && event.altKey)) &&
      (up || down)
    ) {
      event.preventDefault();
      this.moveItem(here, up ? -1 : 1, 'keyboard');
      return true;
    }
    if (this.grabKey === 'space' && event.key === ' ' && !this.grabbed) {
      event.preventDefault();
      this.grabbed = { key: this.keyOf(here), from: here, to: here };
      this.say('grabbed', 'Grabbed item {position} of {count}', {
        position: here + 1,
        count: total,
      });
      return true;
    }
    return this.handleGrabbedKey(event, up, down);
  }

  /** Keys while an item is grabbed. */
  protected handleGrabbedKey(
    event: KeyboardEvent,
    up: boolean,
    down: boolean,
  ): boolean {
    const total = this.totalItems;
    const g = this.grabbed;
    if (!g) return false;
    event.preventDefault();
    if (up || down) {
      g.to = Math.max(0, Math.min(total - 1, g.to + (up ? -1 : 1)));
      this.say('moved', 'Moved to position {position} of {count}', {
        position: g.to + 1,
        count: total,
      });
    } else if (event.key === ' ' || event.key === 'Enter') {
      this.grabbed = null;
      this.finishReorder(
        [g.key],
        g.from,
        g.to + (g.to > g.from ? 1 : 0),
        'keyboard',
      );
      this.say('dropped', 'Dropped at position {position} of {count}', {
        position: g.to + 1,
        count: total,
      });
    } else if (event.key === 'Escape') {
      this.grabbed = null;
      this.send('reordercancel', { keys: [g.key], from: g.from });
      this.say(
        'cancelled',
        'Cancelled. Back to position {position} of {count}',
        { position: g.from + 1, count: total },
      );
    }
    return true;
    return true;
  }

  /** The state of selection, focus and anchor as plain, versioned data. */
  getInteractionState(): {
    version: 1;
    selection: { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] };
    focusedKey: unknown;
    anchorKey: unknown;
  } {
    return {
      version: 1,
      selection: this.getSelection(),
      focusedKey: this.focusKey,
      anchorKey: this.anchorKey,
    };
  }

  /** Restores a saved state; keys that are not loaded yet are waited for. */
  async setInteractionState(
    state: unknown,
    options: { restoreFocus?: boolean; timeout?: number } = {},
  ): Promise<{
    status: 'complete' | 'partial' | 'failed';
    missing: unknown[];
  }> {
    const raw = state as Record<string, unknown> | null;
    if (!raw || typeof raw !== 'object')
      return { status: 'failed', missing: [] };
    const version = (raw.version as number | undefined) ?? 0;
    if (version > 1) return { status: 'failed', missing: [] };
    const selection = (
      version === 0
        ? { mode: 'keys', keys: raw.keys ?? [], exclusions: [] }
        : raw.selection
    ) as { mode: 'keys' | 'all'; keys: unknown[]; exclusions: unknown[] };
    const wanted = selection.mode === 'all' ? [] : selection.keys;
    const deadline = this.now() + (options.timeout ?? 1000);
    let missing = wanted.filter((k) => this.getIndexForKey(k) < 0);
    while (missing.length && this.now() < deadline) {
      await new Promise((done) => setTimeout(done, 20));
      missing = wanted.filter((k) => this.getIndexForKey(k) < 0);
    }
    const present = wanted.filter((k) => !missing.includes(k));
    this.syncSelection();
    if (selection.mode === 'all')
      this.commit(
        { all: true, excluded: new Set(selection.exclusions) },
        'restore',
        [],
      );
    else this.commit({ picked: new Set(present) }, 'restore', present);
    this.anchorKey = raw.anchorKey;
    const focused = raw.focusedKey;
    const at = focused === undefined ? -1 : this.getIndexForKey(focused);
    if (at >= 0) {
      this.focusKey = focused;
      this.focusAt = at;
      this.activeIndex = at;
      if (options.restoreFocus) await this.focusItem(focused);
    }
    return { status: missing.length ? 'partial' : 'complete', missing };
  }

  protected renderDragLayer(): WarVirtualScrollerTemplateResult | typeof nothing {
    const d = this.drag;
    if (!d?.started) return nothing;
    return html`<div class="dragpreview" part="drag-preview" aria-hidden="true">
        ${d.keys.length > 1 ? `${d.keys.length}` : this.defaultText(d.from)}
      </div>
      ${
        d.to >= 0 && d.target === (this as unknown as WarVirtualScroller)
          ? html`<div
              class="dropline"
              part="drop-indicator"
              data-index=${d.to}
            ></div>`
          : nothing
      }`;
  }

  protected renderSelectAll(): WarVirtualScrollerTemplateResult | typeof nothing {
    if (!this.showSelectAll || this.selectionMode !== 'multiple')
      return nothing;
    const count = this.getSelectedCount();
    const state =
      count === 0 ? 'false' : count >= this.totalItems ? 'true' : 'mixed';
    return html`<div
      class="selectall"
      part="select-all"
      role="checkbox"
      tabindex="-1"
      aria-checked=${state}
      aria-label=${(this.messages?.selectAll ?? 'Select all {count} items').replace('{count}', this.totalItems.toLocaleString('en'))}
      @click=${() => (state === 'true' ? this.clearSelection() : this.selectAll())}
    >
      ${count} / ${this.totalItems}
    </div>`;
  }
}
