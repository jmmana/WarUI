import { html, nothing } from 'lit';
import { VirtualScrollerDrag } from './virtual-scroller-drag.js';
import type { WarVirtualScrollerTemplateResult } from './virtual-scroller-api-types.js';

/** Spoken counts, saved interaction state and the select-all box. */
export abstract class VirtualScrollerInteractionState extends VirtualScrollerDrag {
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

  protected renderSelectAll():
    WarVirtualScrollerTemplateResult | typeof nothing {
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
