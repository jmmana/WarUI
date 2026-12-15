/**
 * Range slider tools feature: numeric/date inputs, keyboard-alternative
 * stepper buttons, presets, active filter chip, result count, brush zoom
 * controls, and reset/clear/apply action buttons.
 *
 * Extracted from war-range-slider.ts so basic range sliders do not pay for
 * toolbar controls they do not enable.
 */
import { html, nothing } from 'lit';
import type { MessageValues } from '@warlockcode/warui-core';
import type { WarRangeSliderValue } from '../range-slider-model.js';
import type {
  WarRangeSlider,
  WarRangeSliderSource,
} from '../war-range-slider.js';

interface HostInternals {
  collator: boolean;
  presets: WarRangeSlider['presets'];
  language: string;
  disabled: boolean;
  disabledByForm: boolean;
  readOnly: boolean;
  points: number[];
  count: WarRangeSlider['count'];
  defaultValue: WarRangeSlider['defaultValue'];
  inputs: boolean;
  type: WarRangeSlider['type'];
  stopList: readonly unknown[];
  keyboardAlternatives: boolean;
  allowRemove: boolean;
  chip: boolean;
  chipTemplate: WarRangeSlider['chipTemplate'];
  label: string;
  brush: boolean;
  resetButton: boolean;
  clearButton: boolean;
  apply: boolean;
  busy: boolean;
  externalOf(points: readonly number[]): (number | string | null)[];
  pointsOf(value: WarRangeSliderValue | null): number[];
  text(key: string, values?: MessageValues): string;
  thumbName(index: number): string;
  thumbText(index: number): string;
  onEntry(event: Event, index: number): void;
  nudge(index: number, delta: number): void;
  removeThumb(index: number): void;
  touch(): void;
  applyValue(value: WarRangeSliderValue, source: WarRangeSliderSource): void;
  describe(): string;
  reset(): void;
  clear(): void;
  submit(): Promise<void>;
  zoomTo(min: number | string | null, max: number | string | null): void;
  zoomOut(): void;
}

export function render(host: WarRangeSlider) {
  const self = host as unknown as HostInternals;
  const presets = self.collator
    ? [...(self.presets ?? [])].sort((a, b) =>
        new Intl.Collator(self.language, { numeric: true }).compare(
          a.label,
          b.label,
        ),
      )
    : (self.presets ?? []);
  const button = (
    label: string,
    run: () => void,
    options: { pressed?: boolean; name?: string; part?: string } = {},
  ) =>
    html`<button
      type="button"
      part=${options.part ?? 'button'}
      aria-pressed=${
        options.pressed === undefined ? nothing : String(options.pressed)
      }
      aria-label=${options.name ?? nothing}
      ?disabled=${self.disabled || self.disabledByForm}
      @click=${run}
    >
      ${label}
    </button>`;
  const current = self.externalOf(self.points).join();
  const results =
    self.count && self.points.length
      ? self.text('rangeSliderResults', {
          count: self.count(self.points[0]!, self.points.at(-1)!),
        })
      : '';
  const pristineValue = self.pointsOf(self.defaultValue).join();
  return html`
    ${
      self.inputs
        ? html`<div class="tools">
            ${self.points.map(
              (_, i) =>
                html`<input
                  part="input"
                  aria-label=${self.thumbName(i)}
                  type=${
                    self.type === 'date'
                      ? 'date'
                      : self.type === 'time'
                        ? 'time'
                        : 'text'
                  }
                  inputmode=${
                    self.type === 'number' && !self.stopList.length
                      ? 'decimal'
                      : nothing
                  }
                  .value=${String(self.externalOf(self.points)[i] ?? '')}
                  ?disabled=${self.disabled}
                  ?readonly=${self.readOnly}
                  @change=${(e: Event) => self.onEntry(e, i)}
                />`,
            )}
          </div>`
        : nothing
    }
    ${
      self.keyboardAlternatives
        ? html`<div class="tools">
            ${self.points.map((_, i) => [
              button('−', () => self.nudge(i, -1), {
                name: self.text('rangeSliderDecrease', {
                  name: self.thumbName(i),
                }),
              }),
              html`<span>${self.thumbText(i)}</span>`,
              button('+', () => self.nudge(i, 1), {
                name: self.text('rangeSliderIncrease', {
                  name: self.thumbName(i),
                }),
              }),
              self.allowRemove && self.points.length > 2
                ? button(self.text('rangeSliderRemove'), () =>
                    self.removeThumb(i),
                  )
                : nothing,
            ])}
          </div>`
        : nothing
    }
    ${
      presets.length
        ? html`<div class="tools" part="presets">
            ${presets.map((preset) =>
              button(
                preset.label,
                () => {
                  self.touch();
                  self.applyValue(preset.value, 'preset');
                },
                {
                  pressed:
                    self.externalOf(self.pointsOf(preset.value)).join() ===
                    current,
                },
              ),
            )}
          </div>`
        : nothing
    }
    ${
      self.chip && self.points.join() !== pristineValue
        ? html`<div class="tools">
            <button
              type="button"
              class="chip"
              part="chip"
              aria-label=${`${self.text('rangeSliderRemove')}: ${self.describe()}`}
              @click=${() => self.reset()}
            >
              ${
                self.chipTemplate
                  ? self.chipTemplate(self.describe())
                  : `${self.label || self.text('rangeSliderFilter')}: ${self.describe()}`
              }
              ✕
            </button>
          </div>`
        : nothing
    }
    ${results ? html`<div part="results">${results}</div>` : nothing}
    ${
      self.brush
        ? html`<div class="tools">
            ${button('Zoom to selection', () => {
              const value = self.externalOf(self.points);
              self.zoomTo(value[0] ?? null, value.at(-1) ?? null);
            })}
            ${button('Zoom out', () => self.zoomOut())}
          </div>`
        : nothing
    }
    ${
      self.resetButton || self.clearButton || self.apply
        ? html`<div class="tools" part="actions">
            ${
              self.resetButton
                ? button(self.text('rangeSliderReset'), () => self.reset())
                : nothing
            }
            ${
              self.clearButton
                ? button(self.text('rangeSliderClear'), () => self.clear())
                : nothing
            }
            ${
              self.apply
                ? button(
                    self.busy
                      ? self.text('rangeSliderLoading')
                      : self.text('rangeSliderApply'),
                    () => void self.submit(),
                  )
                : nothing
            }
          </div>`
        : nothing
    }
  `;
}
