import { nothing, html } from 'lit';
import { without } from './select-multi.js';
import { SelectActionsBulk } from './select-actions-bulk.js';

const matches = (
  event: KeyboardEvent,
  shortcut: string,
  apple = false,
): boolean => {
  if (!shortcut) return false;
  // AltGr reports Ctrl+Alt: a printable character, not a shortcut.
  if (event.ctrlKey && event.altKey && event.key.length === 1) return false;
  const parts = shortcut.split('+');
  const key = parts.pop()!.toLowerCase();
  const wanted = new Set(parts.map((part) => part.toLowerCase()));
  return (
    event.key.toLowerCase() === key &&
    (apple ? event.metaKey : event.ctrlKey) === wanted.has('mod') &&
    event.shiftKey === wanted.has('shift') &&
    event.altKey === wanted.has('alt')
  );
};

/** Action bar, header, footer and commit controls of the select panel. */
export abstract class SelectActionsPanel extends SelectActionsBulk {
  protected override multipleKey(
    event: KeyboardEvent,
    inSearch: boolean,
  ): boolean {
    const typing = inSearch && Boolean(this.typedQuery);
    if (this.shown) {
      if (!typing && matches(event, this.shortcut('selectAll'), this.apple)) {
        this.bulkSelect('keyboard', false);
        return true;
      }
      if (!typing && matches(event, this.shortcut('clearAll'), this.apple)) {
        this.clearAll();
        return true;
      }
      if (this.draft && matches(event, this.shortcut('apply'), this.apple)) {
        this.done();
        return true;
      }
      if (matches(event, this.shortcut('selectedOnly'), this.apple)) {
        this.setSelectedOnly(!this.selectedOnly);
        return true;
      }
    }
    // The configured shortcut replaces the built-in Ctrl+A.
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'a')
      return false;
    return super.multipleKey(event, inSearch);
  }


  protected countText(): string {
    const counts = this.getCounts();
    const format = this.selectedCountFormat;
    if (typeof format === 'function') return format(counts);
    if (format === 'of')
      return this.text('countOf', counts.selected).replace(
        '{total}',
        new Intl.NumberFormat(this.locale).format(counts.total),
      );
    return this.text('summary', counts.selected);
  }


  protected renderActionBar() {
    if (!this.multiple) return nothing;
    if (!this.showClearAll && !this.showSelectedCount && !this.showSelectedOnly)
      return nothing;
    const nothingToClear = !this.removable(this.working).length;
    return html`<div part="actions">
      ${
        this.showClearAll
          ? html`<button
              part="clear-all"
              type="button"
              aria-keyshortcuts=${this.shortcutAria('clearAll')}
              ?disabled=${nothingToClear}
              @click=${() => this.clearAll()}
            >
              ${this.text('clearAll')}
            </button>`
          : nothing
      }
      ${
        this.showSelectedOnly
          ? html`<button
              part="selected-only"
              type="button"
              aria-pressed=${this.selectedOnly}
              @click=${() => this.setSelectedOnly(!this.selectedOnly)}
            >
              ${this.text('selectedOnly')}
            </button>`
          : nothing
      }
      ${
        this.showSelectedCount
          ? html`<span part="count">${this.countText()}</span>`
          : nothing
      }
    </div>`;
  }


  protected area(name: 'header' | 'footer') {
    const hidden =
      name === 'header' ? this.hidePanelHeader : this.hidePanelFooter;
    const render =
      name === 'header' ? this.renderPanelHeader : this.renderPanelFooter;
    return html`<div part="panel-${name}" ?hidden=${hidden}>
      <slot name=${name} @slotchange=${() => this.requestUpdate()}></slot>
      ${render ? render(this.getPanelContext()) : nothing}
    </div>`;
  }


  protected override renderHeaderArea() {
    return this.area('header');
  }


  protected override renderTools() {
    return [
      this.actionsPosition === 'header' ? this.renderActionBar() : nothing,
      ...super.renderTools(),
    ];
  }


  protected override renderFooterArea() {
    return [
      this.actionsPosition === 'footer' ? this.renderActionBar() : nothing,
      this.area('footer'),
    ];
  }


  /** Header text read with the list. */
  protected override get listDescription(): string {
    if (this.hidePanelHeader) return '';
    const slot =
      this.renderRoot?.querySelector<HTMLSlotElement>('slot[name=header]');
    return (slot?.assignedNodes() ?? [])
      .map((node) => node.textContent?.trim())
      .join(' ')
      .trim();
  }


  /** Tab goes into the panel's own controls before leaving. */
  protected override tabIntoPanel(event: KeyboardEvent): boolean {
    if (event.shiftKey) return false;
    const panel = this.renderRoot.querySelector('[part=panel]');
    if (!panel) return false;
    const wanted = 'a[href], button:not(:disabled), input, [tabindex="0"]';
    const own = [
      ...panel.querySelectorAll<HTMLElement>(
        'button[part=group-label], [part=group-toggle], [part=panel-footer] :is(a[href], button), [part=actions] button:not(:disabled), [part=footer] button:not(:disabled)',
      ),
    ];
    const slotted = [
      ...this.querySelectorAll<HTMLElement>(':scope > [slot=footer]'),
    ].flatMap((node) => [
      ...(node.matches(wanted) ? [node] : []),
      ...node.querySelectorAll<HTMLElement>(wanted),
    ]);
    const target = this.hidePanelFooter ? own[0] : (slotted[0] ?? own[0]);
    if (!target) return false;
    event.preventDefault();
    target.focus();
    return true;
  }


  /** Added plus removed values of the pending choice. */
  get pendingChangeCount(): number {
    const draft = this.draft ?? this.keptDraft;
    if (!draft) return 0;
    const list = this.list;
    return (
      without(draft, list, this.equal).length +
      without(list, draft, this.equal).length
    );
  }


  get hasPendingChanges(): boolean {
    return this.pendingChangeCount > 0;
  }


  protected override renderPendingMark() {
    return this.keptDraft
      ? html`<span part="pending-mark" title=${this.text('pending')}>•</span>`
      : nothing;
  }


  protected override renderCommitBar() {
    if (!this.multiple || !this.confirmSelection) return nothing;
    const count = this.pendingChangeCount;
    return html`<div part="footer">
      <button part="cancel" type="button" @click=${() => this.cancel()}>
        ${this.text('cancel')}
      </button>
      <button
        part="apply"
        type="button"
        aria-keyshortcuts=${this.shortcutAria('apply')}
        ?disabled=${this.disableApplyWhenPristine && !count}
        @click=${() => this.done()}
      >
        ${this.text('done')}
      </button>
      ${
        this.showPendingChanges && count
          ? html`<span part="pending-count"
              >${this.text('changes', count)}</span
            >`
          : nothing
      }
    </div>`;
  }
}
