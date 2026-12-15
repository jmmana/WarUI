import "./warui-lit.mjs";
import { a as e, t } from "./warui-lit-html.mjs";
// packages/components/dist/components/document-viewer/features/password.js
var n = (e) => e;
function r(r) {
	let i = r.passwordPrompt;
	if (!i) return e``;
	let a = n(r), o = (e) => a.resolvePassword(e), s = () => r.cancelLoad();
	return r.passwordPromptTemplate ? r.passwordPromptTemplate({
		...i,
		submit: o,
		cancel: s
	}) : e`<form
    class="overlay password"
    part="password"
    role="dialog"
    aria-label="Password required"
    @submit=${(e) => {
		e.preventDefault();
		let t = e.target.elements.namedItem("password");
		o(t.value);
	}}
  >
    <p>This document is password protected.</p>
    ${i.reason === "incorrect" ? e`<p class="error" role="alert">
            Incorrect password (attempt
            ${i.attempt - 1}${r.maxPasswordAttempts ? ` of ${r.maxPasswordAttempts}` : ""})
          </p>` : t}
    <input
      name="password"
      type="password"
      autocomplete="off"
      aria-label="Password"
    />
    <button type="submit">Open</button>
    <button type="button" @click=${s}>Cancel</button>
  </form>`;
}
export { r as render };
