import { handleEnqueueAnnouncement } from '../slider-announce.js';
import { applyRawChange } from '../slider-change.js';
import { getSliderHost } from '../slider-host.js';
import { toggleTooltipByKey } from '../slider-modes.js';
/**
 * Slider keyboard-alternatives & keymap help feature (SLID-A07-F06, SLID-A07-F07):
 * button alternatives for jump-to-min/max, step, hold-confirm, tooltip toggle,
 * and the visible keyboard shortcut help panel.
 *
 * Extracted from war-slider.ts so sliders that do not enable
 * `keyboardAlternatives` or `showKeymap` do not pay for these panels.
 */
import { html, nothing, type TemplateResult } from 'lit';
import type { WarSliderKeymapEntry } from '../slider-model.js';
import type { WarSlider } from '../war-slider.js';

interface HostInternals {
  keyboardAlternatives: boolean;
  showKeymap: boolean;
  internalRaw: number;
  effectiveStep: number;
  holdToFill: boolean;
  isInteractionLocked: boolean;
  effectiveTooltipMode: string;
  disabled: boolean;
  keymapId: string;
  applyRawChange(
    raw: number,
    options: {
      programmatic: boolean;
      source: 'user';
      cause: 'button' | 'hold';
      emitInput: boolean;
      emitChange: boolean;
    },
  ): void;
  handleAnnouncementEnqueue(category: 'value' | 'status', text: string): void;
  getFormattedValue(spoken?: boolean): string;
  toggleTooltipByKey(): void;
  getMessage(key: string, vars?: Record<string, unknown>): string;
}

export interface KeyboardAlternativesArgs {
  accessibleName: string;
  min: number;
  max: number;
  decDisabled: boolean;
  incDisabled: boolean;
  showBubble: boolean;
  keymapEntries: readonly WarSliderKeymapEntry[];
}

/** Renders the jump-to-min and decrement buttons. */
function renderAltMinDecrement(self: HostInternals, min: number, decDisabled: boolean): TemplateResult {
  return html`
  <button
    type="button"
    class="action-btn"
    part="alt-min"
    ?disabled=${decDisabled}
    @click=${() => {
      applyRawChange(getSliderHost(self), min, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
      handleEnqueueAnnouncement(getSliderHost(self), 'value', self.getFormattedValue(true));
    }}
  >
    ${self.getMessage('sliderAltJumpMin')}
  </button>
  <button
    type="button"
    class="action-btn"
    part="alt-decrement"
    aria-label=${self.getMessage('sliderDecrease')}
    ?disabled=${decDisabled}
    @click=${() => {
      applyRawChange(getSliderHost(self), self.internalRaw - self.effectiveStep, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
      handleEnqueueAnnouncement(getSliderHost(self), 'value', self.getFormattedValue(true));
    }}
  >
    ${self.getMessage('sliderDecrease')}
  </button>
  `;
}

/** Renders the increment and jump-to-max buttons. */
function renderAltIncrementMax(self: HostInternals, max: number, incDisabled: boolean): TemplateResult {
  return html`
  <button
    type="button"
    class="action-btn"
    part="alt-increment"
    aria-label=${self.getMessage('sliderIncrease')}
    ?disabled=${incDisabled}
    @click=${() => {
      applyRawChange(getSliderHost(self), self.internalRaw + self.effectiveStep, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
      handleEnqueueAnnouncement(getSliderHost(self), 'value', self.getFormattedValue(true));
    }}
  >
    ${self.getMessage('sliderIncrease')}
  </button>
  <button
    type="button"
    class="action-btn"
    part="alt-max"
    ?disabled=${incDisabled}
    @click=${() => {
      applyRawChange(getSliderHost(self), max, {
        programmatic: false,
        source: 'user',
        cause: 'button',
        emitInput: true,
        emitChange: true,
      });
      handleEnqueueAnnouncement(getSliderHost(self), 'value', self.getFormattedValue(true));
    }}
  >
    ${self.getMessage('sliderAltJumpMax')}
  </button>
  `;
}

/** Renders the hold-to-fill confirm button. */
function renderHoldConfirm(self: HostInternals, max: number): TemplateResult {
  return html`
<button
    type="button"
    class="action-btn"
    part="alt-hold-confirm"
    ?disabled=${self.isInteractionLocked}
    @click=${() => {
      applyRawChange(getSliderHost(self), max, {
        programmatic: false,
        source: 'user',
        cause: 'hold',
        emitInput: true,
        emitChange: true,
      });
      handleEnqueueAnnouncement(getSliderHost(self),
        'status',
        self.getMessage('sliderHoldComplete', {
          value: self.getFormattedValue(true),
        }),
      );
    }}
  >
    ${self.getMessage('sliderAltHoldConfirm')}
  </button>
  `;
}

/** Renders the tooltip toggle button. */
function renderTooltipToggle(self: HostInternals, showBubble: boolean): TemplateResult {
  return html`
<button
    type="button"
    class="action-btn"
    part="alt-tooltip"
    aria-pressed=${showBubble ? 'true' : 'false'}
    ?disabled=${self.disabled}
    @click=${() => toggleTooltipByKey(getSliderHost(self))}
  >
    ${self.getMessage('sliderAltTooltip')}
  </button>
  `;
}

/** Renders the keymap reference panel. */
function renderKeymapPanel(self: HostInternals, keymapEntries: readonly WarSliderKeymapEntry[]): TemplateResult {
  return html`
<div
    class="keymap-panel"
    part="keymap"
    id=${self.keymapId}
    role="region"
    aria-label=${self.getMessage('sliderKeymapTitle')}
  >
    <p class="keymap-title">${self.getMessage('sliderKeymapTitle')}</p>
    <ul class="keymap-list">
      ${keymapEntries.map(
        (entry) =>
          html`<li class="keymap-item">
            <kbd class="keymap-key">${entry.key}</kbd>
            <span>${entry.description}</span>
          </li>`,
      )}
    </ul>
  </div>
  `;
}

/** Renders the group of keyboard alternative buttons. */
function renderAlternativesGroup(self: HostInternals, args: KeyboardAlternativesArgs): TemplateResult {
  const { accessibleName, min, max, decDisabled, incDisabled, showBubble } = args;
  return html`<div
    class="keyboard-alternatives"
    part="keyboard-alternatives"
    role="group"
    aria-label=${accessibleName}
  >
    ${renderAltMinDecrement(self, min, decDisabled)}
    ${renderAltIncrementMax(self, max, incDisabled)}
    ${self.holdToFill ? renderHoldConfirm(self, max) : nothing}
    ${self.effectiveTooltipMode !== 'never' ? renderTooltipToggle(self, showBubble) : nothing}
  </div>`;
}

/** Renders the keyboard-alternative buttons and keymap panel. */
export function renderKeyboardAlternatives(
  host: WarSlider,
  args: KeyboardAlternativesArgs,
): TemplateResult {
  const self = host as unknown as HostInternals;
  return html`
    ${self.keyboardAlternatives ? renderAlternativesGroup(self, args) : nothing}
    ${self.showKeymap ? renderKeymapPanel(self, args.keymapEntries) : nothing}
  `;
}
