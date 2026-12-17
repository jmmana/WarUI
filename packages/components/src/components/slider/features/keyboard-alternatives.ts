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

/** Renders the keyboard-alternative buttons and keymap panel. */
export function renderKeyboardAlternatives(
  host: WarSlider,
  args: KeyboardAlternativesArgs,
): TemplateResult {
  const self = host as unknown as HostInternals;
  const {
    accessibleName,
    min,
    max,
    decDisabled,
    incDisabled,
    showBubble,
    keymapEntries,
  } = args;

  return html`
    ${
      self.keyboardAlternatives
        ? html`<div
            class="keyboard-alternatives"
            part="keyboard-alternatives"
            role="group"
            aria-label=${accessibleName}
          >
            <button
              type="button"
              class="action-btn"
              part="alt-min"
              ?disabled=${decDisabled}
              @click=${() => {
                self.applyRawChange(min, {
                  programmatic: false,
                  source: 'user',
                  cause: 'button',
                  emitInput: true,
                  emitChange: true,
                });
                self.handleAnnouncementEnqueue('value', self.getFormattedValue(true));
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
                self.applyRawChange(self.internalRaw - self.effectiveStep, {
                  programmatic: false,
                  source: 'user',
                  cause: 'button',
                  emitInput: true,
                  emitChange: true,
                });
                self.handleAnnouncementEnqueue('value', self.getFormattedValue(true));
              }}
            >
              ${self.getMessage('sliderDecrease')}
            </button>
            <button
              type="button"
              class="action-btn"
              part="alt-increment"
              aria-label=${self.getMessage('sliderIncrease')}
              ?disabled=${incDisabled}
              @click=${() => {
                self.applyRawChange(self.internalRaw + self.effectiveStep, {
                  programmatic: false,
                  source: 'user',
                  cause: 'button',
                  emitInput: true,
                  emitChange: true,
                });
                self.handleAnnouncementEnqueue('value', self.getFormattedValue(true));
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
                self.applyRawChange(max, {
                  programmatic: false,
                  source: 'user',
                  cause: 'button',
                  emitInput: true,
                  emitChange: true,
                });
                self.handleAnnouncementEnqueue('value', self.getFormattedValue(true));
              }}
            >
              ${self.getMessage('sliderAltJumpMax')}
            </button>
            ${
              self.holdToFill
                ? html`<button
                    type="button"
                    class="action-btn"
                    part="alt-hold-confirm"
                    ?disabled=${self.isInteractionLocked}
                    @click=${() => {
                      self.applyRawChange(max, {
                        programmatic: false,
                        source: 'user',
                        cause: 'hold',
                        emitInput: true,
                        emitChange: true,
                      });
                      self.handleAnnouncementEnqueue(
                        'status',
                        self.getMessage('sliderHoldComplete', {
                          value: self.getFormattedValue(true),
                        }),
                      );
                    }}
                  >
                    ${self.getMessage('sliderAltHoldConfirm')}
                  </button>`
                : nothing
            }
            ${
              self.effectiveTooltipMode !== 'never'
                ? html`<button
                    type="button"
                    class="action-btn"
                    part="alt-tooltip"
                    aria-pressed=${showBubble ? 'true' : 'false'}
                    ?disabled=${self.disabled}
                    @click=${() => self.toggleTooltipByKey()}
                  >
                    ${self.getMessage('sliderAltTooltip')}
                  </button>`
                : nothing
            }
          </div>`
        : nothing
    }
    ${
      self.showKeymap
        ? html`<div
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
          </div>`
        : nothing
    }
  `;
}
