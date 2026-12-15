/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return */
import { html, nothing } from 'lit';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Host = Record<string, any>;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = Record<string, any>;

export function render(host: Host) {
  if (!host.calculator) return nothing;
  const label = `${host.label || 'Amount'}: calculator`;
  const preview = host.calculatorOpen
    ? host.calculate(host.calculatorText)
    : null;
  const keys = [
    '7',
    '8',
    '9',
    '÷',
    '4',
    '5',
    '6',
    '×',
    '1',
    '2',
    '3',
    '-',
    '0',
    '.',
    '⌫',
    '+',
  ];
  return html`<button
      type="button"
      part="calculator-button"
      aria-haspopup="dialog"
      aria-expanded=${host.calculatorOpen ? 'true' : 'false'}
      aria-label=${label}
      ?disabled=${host.disabled || host.readonly}
      @click=${() =>
        host.calculatorOpen ? host.closeCalculator() : host.openCalculator()}
    >
      ±×
    </button>
    ${
      host.calculatorOpen
        ? html`<div
            part="calculator"
            role="dialog"
            aria-label=${label}
            @keydown=${(event: KeyboardEvent) => {
              if (event.key === 'Escape') {
                event.stopPropagation();
                host.closeCalculator();
              }
            }}
          >
            <input
              part="calculator-input"
              inputmode="decimal"
              aria-label="Expression"
              aria-invalid=${host.calculatorProblem ? 'true' : 'false'}
              .value=${host.calculatorText}
              @input=${(event: Event) => {
                host.calculatorText = (
                  event.target as HTMLInputElement
                ).value;
                host.calculate(host.calculatorText);
                host.requestUpdate();
              }}
              @keydown=${(event: KeyboardEvent) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  host.applyCalculator();
                }
              }}
            />
            <output part="calculator-result" aria-live="polite">
              ${
                host.calculatorProblem ||
                (preview === null ? '' : `= ${preview}`)
              }
            </output>
            <span part="calculator-keys" role="group" aria-label="Keys">
              ${keys.map(
                (key) =>
                  html`<button
                    type="button"
                    @click=${() => {
                      host.calculatorText =
                        key === '⌫'
                          ? host.calculatorText.slice(0, -1)
                          : host.calculatorText + key;
                      host.calculate(host.calculatorText);
                      host.requestUpdate();
                    }}
                  >
                    ${key}
                  </button>`,
              )}
              <button
                type="button"
                @click=${() => {
                  host.calculatorText = '';
                  host.calculatorProblem = '';
                  host.requestUpdate();
                }}
              >
                C
              </button>
            </span>
            ${
              host.calculatorHistory && host.calculatorLog.length
                ? html`<ol part="calculator-history" aria-label="History">
                    ${host.calculatorLog.map(
                      (entry: Row) =>
                        html`<li>
                          <button
                            type="button"
                            @click=${() => {
                              host.calculatorText = entry.result;
                              host.requestUpdate();
                            }}
                          >
                            ${entry.expression} = ${entry.result}
                          </button>
                        </li>`,
                    )}
                  </ol>`
                : nothing
            }
            <button
              type="button"
              part="calculator-apply"
              @click=${() => host.applyCalculator()}
            >
              Apply
            </button>
            <button type="button" @click=${() => host.closeCalculator()}>
              Cancel
            </button>
          </div>`
        : nothing
    }`;
}
