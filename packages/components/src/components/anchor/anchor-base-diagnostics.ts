import type { WarAnchorState } from './anchor-types.js';
import type { WarAnchorItem } from './anchor-model.js';
import { getAnchorHost } from './anchor-host.js';
import { AnchorBaseReadState } from './anchor-base-read-state.js';

/** Statistics, diagnostics, descriptions and item updates of the anchor. */
export abstract class AnchorBaseDiagnostics extends AnchorBaseReadState {
  /** Local click and copy counts by section. @exception sync-public-contract */
  getStats(): Record<string, number> {
    const host = getAnchorHost(this);
    return Object.fromEntries(host.stats);
  }

  /** Stays in the core because the public API reads getState synchronously. @exception sync-public-contract */
  getState(): WarAnchorState {
    const host = getAnchorHost(this);
    return {
      active: host.value,
      values: [...host.values],
      count: this.entries().length,
      progress: host.ratio,
      read: [...host.read],
      collapsed: host.isNarrow,
    };
  }

  /** Stays in the core because the public API reads diagnostics synchronously. @exception sync-public-contract */
  diagnostics(): {
    renders: number;
    measures: number;
    rendered: number;
    missing: string[];
  } {
    const host = getAnchorHost(this);
    return {
      renders: host.renders,
      measures: host.measures,
      rendered: this.renderRoot.querySelectorAll('[part~="link"]').length,
      missing: this.entries()
        .filter(
          ({ item }) =>
            !item.external &&
            (item.href ?? '#').startsWith('#') &&
            !this.targetOf(item.id),
        )
        .map(({ item }) => item.id),
    };
  }

  /** The whole list as text. @exception sync-public-contract */
  describe(): string {
    const host = getAnchorHost(this);
    return this.entries()
      .map(
        ({ item, level }) =>
          `${'- '.repeat(level - 1)}${item.label}${item.id === host.value ? ' (current)' : ''}`,
      )
      .join('. ');
  }

  /** What changed since the previous call. @exception sync-public-contract */
  describeChanges(): string {
    const host = getAnchorHost(this);
    const next = this.describe();
    const before = host.lastSummary;
    host.lastSummary = next;
    if (before === next) return 'No change';
    return before ? `Was: ${before}. Now: ${next}` : `Now: ${next}`;
  }

  /** The current value of every public style token. @exception sync-public-contract */
  exportTokens(): Record<string, string> {
    const style = getComputedStyle(this);
    return Object.fromEntries(
      [
        'accent',
        'color',
        'rail-color',
        'item-height',
        'indent',
        'radius',
        'font-size',
        'font-scale',
        'font-family',
        'line-height',
        'max-height',
        'progress-height',
        'offset-top',
      ].map((name) => [
        `--war-anchor-${name}`,
        style.getPropertyValue(`--war-anchor-${name}`).trim(),
      ]),
    );
  }

  /** Replaces one entry. @exception sync-public-contract */
  updateItem(id: string, patch: Partial<WarAnchorItem>): void {
    const host = getAnchorHost(this);
    const apply = (items: readonly WarAnchorItem[]): WarAnchorItem[] =>
      items.map((item) =>
        item.id === id
          ? { ...item, ...patch }
          : item.children
            ? { ...item, children: apply(item.children) }
            : item,
      );
    host.items = apply(host.items ?? []);
  }

  /** Loads the entries again. @exception sync-public-contract */
  async retry(): Promise<void> {
    const host = getAnchorHost(this);
    if (!host.loadItems) return;
    host.loading = true;
    host.error = '';
    try {
      host.loaded = await host.loadItems();
    } catch (error) {
      host.error = host.getText('error');
      host.emitValue('error', { id: '', error: String(error) });
    }
    host.loading = false;
    await this.updateComplete;
    this.measure();
  }

  /** Stays in the core because the public API reads focus synchronously. @exception sync-public-contract */
  override focus(options?: FocusOptions): void {
    const host = getAnchorHost(this);
    (
      host.getLink(host.value) ??
      this.renderRoot.querySelector<HTMLElement>('[part~="link"]')
    )?.focus(options);
  }
}
