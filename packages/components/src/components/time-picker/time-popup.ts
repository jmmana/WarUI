import { html, nothing, type TemplateResult } from 'lit';
import { parseIsoTime, timeSlots, toIsoTime } from '@warlockcode/warui-core/datetime/plain-time';
import { DatePopupController } from '../../date-fields/popup-controller.js';
import { renderSpinners, getStartSeconds } from './time-spinners.js';
import type { WarTimePicker } from './war-time-picker.js';
import { registerPopupTexts } from '../../date-fields/popup-texts.js';

registerPopupTexts();

/** The dialog of a time picker: spin buttons over a list of times. */
export class TimePopup extends DatePopupController {
  /** The option in the tab order, in seconds. */
  private active = 0;

  constructor(private readonly picker: WarTimePicker) {
    super(picker, {
      opened: () => {
        this.active = this.getNearest(parseIsoTime(picker.value) ?? getStartSeconds(picker));
      },
      focus: (root) => this.focusActive(root),
    });
  }

  /** The times of the list: every half hour unless a step is set. */
  private getSlots(): number[] {
    const picker = this.picker;
    return timeSlots(
      (picker.minuteStep || 30) * 60,
      parseIsoTime(picker.min),
      parseIsoTime(picker.max),
    );
  }

  private getNearest(seconds: number): number {
    const slots = this.getSlots();
    return slots.find((slot) => slot >= seconds) ?? slots.at(-1) ?? 0;
  }

  private focusActive(root: ParentNode): void {
    const option = root.querySelector<HTMLElement>('[role=option][tabindex="0"]');
    option?.scrollIntoView?.({ block: 'center' });
    option?.focus();
  }

  private handleChoice(seconds: number): void {
    this.picker.commit(toIsoTime(seconds, this.picker.showSeconds));
    this.picker.setUserOpen(false);
  }

  private readonly handleKeydown = async (event: KeyboardEvent): Promise<void> => {
    const slots = this.getSlots();
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      this.handleChoice(this.active);
      return;
    }
    const at = slots.indexOf(this.active);
    const targets: Record<string, number> = {
      ArrowUp: at - 1,
      ArrowDown: at + 1,
      PageUp: at - 8,
      PageDown: at + 8,
      Home: 0,
      End: slots.length - 1,
    };
    const next = targets[event.key];
    if (next === undefined) return;
    event.preventDefault();
    this.active = slots[Math.max(0, Math.min(slots.length - 1, next))] ?? this.active;
    this.picker.requestUpdate();
    await this.picker.updateComplete;
    this.focusActive(this.picker.renderRoot);
  };

  private renderList(): TemplateResult {
    const current = parseIsoTime(this.picker.value);
    return html`<div
      part="listbox"
      role="listbox"
      aria-label=${this.picker.text('Times')}
      @keydown=${this.handleKeydown}
    >
      ${this.getSlots().map(
        (slot) =>
          html`<div
            part="option"
            role="option"
            tabindex=${slot === this.active ? '0' : '-1'}
            aria-selected=${slot === current ? 'true' : 'false'}
            @click=${() => this.handleChoice(slot)}
          >
            ${this.picker.formatSeconds(slot)}
          </div>`,
      )}
    </div>`;
  }

  private renderFooter(): TemplateResult {
    const picker = this.picker;
    const now = (): void => {
      const date = new Date();
      const seconds = date.getHours() * 3600 + date.getMinutes() * 60 + date.getSeconds();
      this.handleChoice(seconds);
    };
    return html`<div part="footer">
      <button part="now" type="button" @click=${now}>${picker.text('Now')}</button>
      <button
        part="clear"
        type="button"
        @click=${() => {
          picker.clear();
          picker.setUserOpen(false);
        }}
      >
        ${picker.text('Clear')}
      </button>
      <button part="close" type="button" @click=${() => picker.setUserOpen(false)}>
        ${picker.text('Close')}
      </button>
    </div>`;
  }

  render(): TemplateResult {
    const picker = this.picker;
    return html`<dialog part="dialog" aria-label=${picker.label || picker.text('ChooseTime')}>
      ${picker.open
        ? html`${renderSpinners(picker)}${this.renderList()}${this.renderFooter()}`
        : nothing}
    </dialog>`;
  }
}
