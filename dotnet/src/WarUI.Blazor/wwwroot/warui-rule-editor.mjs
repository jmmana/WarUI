import { r as e } from "./warui-lit.mjs";
import { t } from "./warui-lit-html.mjs";
import { n } from "./warui-pivot-rule-editor.mjs";
// packages/components/dist/components/pivot-grid/features/rule-editor.js
function r(e, r, i) {
	return r ? n({
		draft: r.rules,
		options: e.ruleEditor ?? {},
		locale: e.locale,
		error: r.error,
		requireDescription: !!e.conditionalA11y?.enabled,
		onChange: (t, n) => {
			let i = r.rules[t];
			i && (r.rules[t] = {
				...i,
				...n
			}), r.error = void 0, e.requestUpdate();
		},
		onAdd: () => {
			r.rules.push({
				id: `rule-${r.rules.length}`,
				type: "threshold",
				operator: "gt",
				value: 0
			}), e.requestUpdate();
		},
		onRemove: (t) => {
			r.rules.splice(t, 1), e.requestUpdate();
		},
		onMove: (t, n) => {
			let i = t + n;
			if (i < 0 || i >= r.rules.length) return;
			let [a] = r.rules.splice(t, 1);
			a && r.rules.splice(i, 0, a), r.rules.forEach((e, t) => e.priority = r.rules.length - t), e.requestUpdate();
		},
		onApply: () => i(),
		onCancel: () => e.closeRuleEditor()
	}) : t;
}
var i = e`
  .rule-editor {
    position: fixed;
    inset-block-start: 10%;
    inset-inline: 0;
    margin-inline: auto;
    inline-size: min(48rem, 94vw);
    max-block-size: 80vh;
    overflow: auto;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 1rem;
    background: var(--_surface);
    color: var(--_text);
    border: 1px solid var(--_border);
    border-radius: 0.5rem;
    z-index: 10;
  }
  .rule-editor .rules {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
  }
  .rule-editor .rule {
    display: flex;
    flex-wrap: wrap;
    gap: 0.25rem;
    align-items: center;
  }
`;
export { r as render, i as styles };
