import { html, nothing } from 'lit';
import { PIN_INPUT_STATES } from './pin-input-states.js';
import type { MessageValues } from '@warlockcode/warui-core';
import { formatPinInputNumber, pinInputMessage, pinInputPseudo, formatPinInputTime } from './pin-input-i18n.js';
import { getPinInputHost } from './pin-input-host.js';
import { PinInputBaseDescribe } from './pin-input-base-describe.js';
import { getCustomStates } from '../../functions/form/get-custom-states.js';

/** Assist text, states, messages and expiry text of the pin input. */
export abstract class PinInputBaseText extends PinInputBaseDescribe {
  private renderAssist() {
    const host = getPinInputHost(this);
    const description = [this.describe(), host.idText(host.describedBy)]
      .filter(Boolean)
      .join(' ');
    const text = host.textAlternative;
    return html`<span class="sr" id="description">${description}</span>${
        text === 'visible' || text === 'hidden'
          ? html`<span part="text" class=${text === 'hidden' ? 'sr' : ''}
              >${this.describe()}</span
            >`
          : nothing
      }${
        host.tooltip && host.tooltipOpen
          ? html`<span part="tooltip" role="tooltip"
              ><slot name="tooltip">${host.tooltip}</slot></span
            >`
          : nothing
      }${
        host.keyboardAlternatives
          ? html`<button
                part="paste"
                type="button"
                ?disabled=${host.locked}
                @click=${host.pasteFromClipboard}
              >
                Paste code</button
              ><button
                part="clear"
                type="button"
                ?disabled=${host.locked}
                @click=${() => host.commit([], 0)}
              >
                Clear code
              </button>`
          : nothing
      }`;
  }


  private syncStates(): void {
    const host = getPinInputHost(this);
    const filled = host.chars.length;
    const progress =
      filled === 0 ? 'empty' : this.complete ? 'complete' : 'partial';
    const current = host.state === 'idle' ? progress : host.state;
    this.dataset.state = current;
    const states = getCustomStates(host.internals);
    if (!states) return;
    for (const name of PIN_INPUT_STATES) {
      if (name === current || name === progress) states.add(name);
      else states.delete(name);
    }
  }


  private t(key: string, values?: MessageValues): string {
    const host = getPinInputHost(this);
    const locale = host.localize.locale;
    const formatted = values
      ? Object.fromEntries(
          Object.entries(values).map(([name, value]) => [
            name,
            typeof value === 'number' && key === 'pinExpiresIn'
              ? formatPinInputNumber(value, locale, {
                  ...(host.numberingSystem
                    ? { numberingSystem: host.numberingSystem }
                    : {}),
                })
              : value,
          ]),
        )
      : undefined;
    const text =
      pinInputMessage(key, locale, formatted, host.messages) ??
      host.localize.message(key, formatted);
    return host.pseudoLocale ? pinInputPseudo(text) : text;
  }


  private get expiryText(): string {
    const host = getPinInputHost(this);
    if (host.expiryFormat === 'time') {
      return formatPinInputTime(
        new Date(Date.now() + host.expiresLeft * 1000),
        host.localize.locale,
        { calendar: host.calendar, timeZone: host.timeZone },
      );
    }
    if (host.abbreviate)
      return formatPinInputNumber(host.expiresLeft, host.localize.locale, {
        style: 'unit',
        unit: 'second',
        unitDisplay: 'narrow',
      });
    return this.t('pinExpiresIn', { s: host.expiresLeft });
  }
}
