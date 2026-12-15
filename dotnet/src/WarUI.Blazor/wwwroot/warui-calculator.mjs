import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/currency-input/features/calculator.js
function n(n) {
	if (!n.calculator) return t;
	let r = `${n.label || "Amount"}: calculator`, i = n.calculatorOpen ? n.calculate(n.calculatorText) : null;
	return e`<button
      type="button"
      part="calculator-button"
      aria-haspopup="dialog"
      aria-expanded=${n.calculatorOpen ? "true" : "false"}
      aria-label=${r}
      ?disabled=${n.disabled || n.readonly}
      @click=${() => n.calculatorOpen ? n.closeCalculator() : n.openCalculator()}
    >
      ±×
    </button>
    ${n.calculatorOpen ? e`<div
            part="calculator"
            role="dialog"
            aria-label=${r}
            @keydown=${(e) => {
		e.key === "Escape" && (e.stopPropagation(), n.closeCalculator());
	}}
          >
            <input
              part="calculator-input"
              inputmode="decimal"
              aria-label="Expression"
              aria-invalid=${n.calculatorProblem ? "true" : "false"}
              .value=${n.calculatorText}
              @input=${(e) => {
		n.calculatorText = e.target.value, n.calculate(n.calculatorText), n.requestUpdate();
	}}
              @keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), n.applyCalculator());
	}}
            />
            <output part="calculator-result" aria-live="polite">
              ${n.calculatorProblem || (i === null ? "" : `= ${i}`)}
            </output>
            <span part="calculator-keys" role="group" aria-label="Keys">
              ${[
		"7",
		"8",
		"9",
		"÷",
		"4",
		"5",
		"6",
		"×",
		"1",
		"2",
		"3",
		"-",
		"0",
		".",
		"⌫",
		"+"
	].map((t) => e`<button
                    type="button"
                    @click=${() => {
		n.calculatorText = t === "⌫" ? n.calculatorText.slice(0, -1) : n.calculatorText + t, n.calculate(n.calculatorText), n.requestUpdate();
	}}
                  >
                    ${t}
                  </button>`)}
              <button
                type="button"
                @click=${() => {
		n.calculatorText = "", n.calculatorProblem = "", n.requestUpdate();
	}}
              >
                C
              </button>
            </span>
            ${n.calculatorHistory && n.calculatorLog.length ? e`<ol part="calculator-history" aria-label="History">
                    ${n.calculatorLog.map((t) => e`<li>
                          <button
                            type="button"
                            @click=${() => {
		n.calculatorText = t.result, n.requestUpdate();
	}}
                          >
                            ${t.expression} = ${t.result}
                          </button>
                        </li>`)}
                  </ol>` : t}
            <button
              type="button"
              part="calculator-apply"
              @click=${() => n.applyCalculator()}
            >
              Apply
            </button>
            <button type="button" @click=${() => n.closeCalculator()}>
              Cancel
            </button>
          </div>` : t}`;
}
export { n as render };
