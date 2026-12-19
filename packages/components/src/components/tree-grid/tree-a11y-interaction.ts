import { type TemplateResult, nothing, html } from 'lit';
import { NAV_LABELS, BINDING_LABELS } from './tree-a11y-labels.js';
import { TreeA11yRecovery } from './tree-a11y-recovery.js';

/** Cell interaction mode and the keyboard help dialog. */
export abstract class TreeA11yInteraction extends TreeA11yRecovery {
  // ------------------------------------------------------ interaction mode

  protected maybeEnterInteraction(
    event: KeyboardEvent,
    row: HTMLElement,
    target: HTMLElement,
  ): boolean {
    const enter = this.g.enterInteractionKeys ?? ['Enter', 'F2'];
    const inEditor = !!target.closest(
      'input,select,textarea,[contenteditable]',
    );
    if (inEditor) {
      const exits = this.g.exitInteractionKeys ?? ['Escape'];
      if (exits.includes(event.key)) {
        const cell = target.closest<HTMLElement>('.cell[data-field]');
        const rowId = row.dataset['key']!;
        const colId = cell?.dataset['field'] ?? '';
        this.fire('cell-interaction-end', { rowId, colId, reason: 'cancel' });
        this.grid.expansion.focusRow(rowId, colId);
        this.interacting = undefined;
        return true;
      }
      return false;
    }
    if (
      !enter.includes(event.key) ||
      !(event.target as HTMLElement).matches('.cell[data-field]')
    )
      return false;
    const cell = event.target as HTMLElement;
    const widgets = cell.querySelectorAll<HTMLElement>(
      'input,select,textarea,button,a[href],[tabindex]',
    );
    if (!widgets.length) return false;
    this.interacting = {
      rowId: row.dataset['key']!,
      colId: cell.dataset['field']!,
    };
    this.fire('cell-interaction-start', this.interacting);
    widgets[0]!.focus();
    event.preventDefault();
    return true;
  }

  protected interactionKey(event: KeyboardEvent, target: HTMLElement): boolean {
    const cur = this.interacting!;
    const cell = this.grid.shadowRoot?.querySelector<HTMLElement>(
      `.row[data-key="${CSS.escape(cur.rowId)}"] .cell[data-field="${CSS.escape(cur.colId)}"]`,
    );
    const exits = this.g.exitInteractionKeys ?? ['Escape'];
    const leave = (reason: string) => {
      this.interacting = undefined;
      this.fire('cell-interaction-end', { ...cur, reason });
      cell?.focus();
    };
    if (exits.includes(event.key)) {
      event.preventDefault();
      event.stopPropagation();
      leave('cancel');
      return true;
    }
    if (event.key === 'Enter' && target.matches('input,select')) {
      event.preventDefault();
      leave('commit');
      return true;
    }
    if (event.key === 'Tab' && cell) {
      const items = [
        ...cell.querySelectorAll<HTMLElement>(
          'input,select,textarea,button,a[href],[tabindex]',
        ),
      ];
      if (!items.length) return false;
      const i = items.indexOf(target);
      const next =
        items[(i + (event.shiftKey ? -1 : 1) + items.length) % items.length]!;
      event.preventDefault();
      next.focus();
      return true;
    }
    if (
      event.key.startsWith('Arrow') ||
      event.key === 'Home' ||
      event.key === 'End'
    ) {
      event.stopPropagation();
      return true; // let the widget have it
    }
    return false;
  }

  // ------------------------------------------------------------ help dialog

  openKeyboardHelp(from?: HTMLElement): void {
    let current: HTMLElement | undefined;
    try {
      current =
        (this.grid.shadowRoot?.activeElement as HTMLElement | null) ??
        undefined;
    } catch {
      /* no focus yet */
    }
    this.helpReturn = from ?? current;
    this.helpOpen = true;
    this.grid.requestUpdate();
    void this.grid.updateComplete.then(() => {
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('[data-help] button')
        ?.focus();
    });
  }

  closeKeyboardHelp(): void {
    this.helpOpen = false;
    this.grid.requestUpdate();
    const back = this.helpReturn;
    this.helpReturn = undefined;
    void this.grid.updateComplete.then(() => back?.focus());
  }

  protected helpKey(event: KeyboardEvent): boolean {
    if (event.key === 'Escape') {
      event.preventDefault();
      this.closeKeyboardHelp();
      return true;
    }
    if (event.key === 'Tab') {
      event.preventDefault(); // one focusable control: the close button
      this.grid.shadowRoot
        ?.querySelector<HTMLElement>('[data-help] button')
        ?.focus();
      return true;
    }
    return true;
  }

  renderHelp(): TemplateResult | typeof nothing {
    if (!this.helpOpen) return nothing;
    const bindings = this.getKeyBindings();
    return html`<div
      class="help"
      data-help
      @keydown=${(e: KeyboardEvent) => this.helpKey(e)}
      role="dialog"
      aria-modal="true"
      aria-label=${this.msg('helpTitle')}
    >
      <h2>${this.msg('helpTitle')}</h2>
      <dl>
        ${NAV_LABELS.map(
          ([k, d]) =>
            html`<dt>${k}</dt>
              <dd>${d}</dd>`,
        )}
        ${Object.entries(bindings).map(
          ([a, keys]) =>
            html`<dt>${keys.join(' / ')}</dt>
              <dd>${BINDING_LABELS[a] ?? a}</dd>`,
        )}
        ${this.grid.commandRegistry.shortcutList().map(
          (c) =>
            html`<dt>${c.shortcut}</dt>
              <dd>${c.label}</dd>`,
        )}
      </dl>
      <button type="button" @click=${() => this.closeKeyboardHelp()}>
        ${this.msg('helpClose')}
      </button>
    </div>`;
  }
}
