import "./warui-lit.mjs";
import { a as e } from "./warui-lit-html.mjs";
// packages/components/dist/components/password-input/panels.js
function t(t, n, r, i) {
	let a = r ? t.text(`passwordLevel${n}`) : "", o = t.text("passwordStrength", { level: a || "—" });
	return e`<div
    part="strength"
    data-testid="strength"
    role="meter"
    aria-label=${t.text("passwordStrength", { level: "" }).replace(/[:\s]+$/u, "")}
    aria-valuemin="0"
    aria-valuemax="4"
    aria-valuenow=${n}
    aria-valuetext=${o}
  >
    ${i === "text" ? "" : e`<div class="meter" data-style=${i} data-score=${n}>
            ${[
		1,
		2,
		3,
		4
	].map((t) => e`<i ?data-on=${r && t <= Math.max(1, n)}></i>`)}
          </div>`}
    <span part="strength-text">${o}</span>
  </div>`;
}
function n(t, n, r) {
	let i = n.map((e) => ({
		rule: e,
		text: t.ruleText(e)
	}));
	if (r === "alphabetical") {
		let e = new Intl.Collator(t.locale);
		i.sort((t, n) => e.compare(t.text, n.text));
	}
	return e`<ul part="rules" aria-label=${t.text("passwordRules")}>
    ${i.map(({ rule: n, text: r }) => e`<li data-rule=${n.id} ?data-met=${n.met}>
          <bdi
            >${t.text(n.met ? "passwordRuleMet" : "passwordRuleUnmet", { rule: r })}</bdi
          >
        </li>`)}
  </ul>`;
}
var r = [..."abcdefghijklmnopqrstuvwxyz0123456789!?@#$%&*-_"];
function i(t, n, i) {
	let a = (e) => {
		let t = [...e.currentTarget.querySelectorAll("button")], n = t.indexOf(e.target), r = {
			ArrowRight: 1,
			ArrowLeft: -1
		}[e.key];
		if (!r || n < 0) return;
		e.preventDefault();
		let i = t[(n + r + t.length) % t.length];
		t.forEach((e) => e.tabIndex = e === i ? 0 : -1), i.focus();
	}, o = (e) => e.preventDefault();
	return e`<div
    class="keyboard"
    part="keyboard"
    dir="ltr"
    role="group"
    aria-label=${t.text("passwordKeyboard")}
    @keydown=${a}
  >
    <button
      type="button"
      tabindex="0"
      data-key="shift"
      aria-pressed=${n}
      @pointerdown=${o}
      @click=${() => i("shift")}
    >
      ${t.text("passwordShift")}
    </button>
    ${r.map((t) => {
		let r = n ? t.toUpperCase() : t;
		return e`<button
        type="button"
        tabindex="-1"
        data-key=${t}
        @pointerdown=${o}
        @click=${() => i(r)}
      >
        ${r}
      </button>`;
	})}
    <button
      type="button"
      tabindex="-1"
      data-key="backspace"
      @pointerdown=${o}
      @click=${() => i("backspace")}
    >
      ${t.text("passwordBackspace")}
    </button>
  </div>`;
}
export { t as n, n as r, i as t };
