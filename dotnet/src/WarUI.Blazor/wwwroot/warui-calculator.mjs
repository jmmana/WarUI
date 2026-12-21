import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/currency-input/features/calculator.js
var n = "789÷456×123-0.⌫+".split("");
function r(e, t) {
	e.calculatorText = t === "⌫" ? e.calculatorText.slice(0, -1) : e.calculatorText + t, e.calculate(e.calculatorText), e.requestUpdate();
}
function i(t) {
	return e`<span part="calculator-keys" role="group" aria-label="Keys">
${n.map((n) => e`<button type="button" @click=${() => r(t, n)}>
${n}
</button>`)}
<button
type="button"
@click=${() => {
		t.calculatorText = "", t.calculatorProblem = "", t.requestUpdate();
	}}
>
C
</button>
</span>`;
}
function a(n) {
	return !n.calculatorHistory || !n.calculatorLog.length ? t : e`<ol part="calculator-history" aria-label="History">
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
</ol>`;
}
function o(t, n) {
	let r = t.calculate(t.calculatorText);
	return e`<div
part="calculator"
role="dialog"
aria-label=${n}
@keydown=${(e) => {
		e.key === "Escape" && (e.stopPropagation(), t.closeCalculator());
	}}
>
<input
part="calculator-input"
inputmode="decimal"
aria-label="Expression"
aria-invalid=${t.calculatorProblem ? "true" : "false"}
.value=${t.calculatorText}
@input=${(e) => {
		t.calculatorText = e.target.value, t.calculate(t.calculatorText), t.requestUpdate();
	}}
@keydown=${(e) => {
		e.key === "Enter" && (e.preventDefault(), t.applyCalculator());
	}}
/>
<output part="calculator-result" aria-live="polite">
${t.calculatorProblem || (r === null ? "" : `= ${r}`)}
</output>
${i(t)} ${a(t)}
<button
type="button"
part="calculator-apply"
@click=${() => t.applyCalculator()}
>
Apply
</button>
<button type="button" @click=${() => t.closeCalculator()}>Cancel</button>
</div>`;
}
function s(n) {
	if (!n.calculator) return t;
	let r = `${n.label || "Amount"}: calculator`;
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
${n.calculatorOpen ? o(n, r) : t}`;
}
export { s as render };
