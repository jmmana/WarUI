import { html, nothing, type TemplateResult } from 'lit';
import { todayIso } from '@warlockcode/warui-core/datetime/plain-date';
import { CalendarView, type CalendarSource } from './calendar-view.js';
import { DatePopupController } from './popup-controller.js';

export interface CalendarPopupParts {
  /** Where the calendar starts. */
  initialDate(): string;
  /** Before the dialog shows. */
  prepare?(): void;
  /** Content beside the calendar. */
  aside?(): TemplateResult | typeof nothing;
  /** Spoken guidance under the calendar. */
  status?(): string;
  today(): void;
}

/** A dialog with a calendar and its footer. */
export class CalendarPopup extends DatePopupController {
  private readonly view: CalendarView;

  constructor(
    private readonly source: CalendarSource & { readonly label: string },
    private readonly parts: CalendarPopupParts,
  ) {
    super(source.host, {
      opened: () => {
        parts.prepare?.();
        this.view.reset(parts.initialDate());
      },
      focus: (root) => this.view.focus(root),
    });
    this.view = new CalendarView(source);
  }

  private renderFooter(): TemplateResult {
    const host = this.source.host;
    return html`<div part="footer">
      <button
        part="today"
        type="button"
        ?disabled=${this.source.isDisabled(todayIso())}
        @click=${() => this.parts.today()}
      >
        ${host.text('Today')}
      </button>
      <button
        part="clear"
        type="button"
        @click=${() => {
          host.clear();
          host.setUserOpen(false);
        }}
      >
        ${host.text('Clear')}
      </button>
      <button part="close" type="button" @click=${() => host.setUserOpen(false)}>
        ${host.text('Close')}
      </button>
    </div>`;
  }

  render(): TemplateResult {
    const host = this.source.host;
    return html`<dialog part="dialog" aria-label=${this.source.label} aria-describedby="help">
      ${host.open
        ? html`<div class="layout">
              ${this.parts.aside?.() ?? nothing}
              <div>${this.view.render()}</div>
            </div>
            <p class="status" part="status" role="status">${this.parts.status?.() ?? nothing}</p>
            ${this.renderFooter()}
            <p class="sr" id="help">${host.text('Help')}</p>`
        : nothing}
    </dialog>`;
  }
}
