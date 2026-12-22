import { WarUIConfig } from '../../base/war-ui-config.js';
import { pseudo, type WarPopoverFormatters, popoverFormatters } from './popover-format.js';
import '@floating-ui/dom';
import { getPopoverHost } from './popover-host.js';
import { WarPopoverBaseState } from './popover-base-state.js';

/** Text, formatting, clock, record and event helpers of the popover. */
export abstract class WarPopoverBaseText extends WarPopoverBaseState {
  /** @exception default-path */
  protected text(
    key: string,
    values?: Record<string, string | number>,
  ): string {
    const host = getPopoverHost(this);
    let text = this.messages?.[key] ?? WarUIConfig.get().i18n?.[key];
    if (text === undefined) text = host.localize.message(key, values);
    for (const [name, value] of Object.entries(values ?? {}))
      text = text.split(`{${name}}`).join(String(value));
    return this.pseudoLocale ? pseudo(text) : text;
  }
  /**
   * Locale-aware helpers for the current language, calendar and time zone.
   * @exception sync-public-contract Synchronous element member; callers: features/footer.ts, popover-base-render.ts.
   */
  get format(): WarPopoverFormatters {
    const host = getPopoverHost(this);
    return popoverFormatters(host.localize.locale, {
      numberingSystem: this.numberingSystem,
      calendar: this.calendar,
      timeZone: this.timeZone,
    });
  }
  /** @exception default-path */
  protected now(): number {
    return this.clock ? this.clock() : Date.now();
  }
  /** @exception default-path */
  private record(type: string, detail: unknown): void {
    this.eventLog.push({ type, detail, at: this.now() });
    if (this.eventLog.length > 50) this.eventLog.shift();
  }
  /** @exception default-path */
  protected fire(name: string, detail: unknown, cancelable = false): boolean {
    this.record(`war-${name}`, detail);
    return this.emit(name, detail, { cancelable });
  }
}
