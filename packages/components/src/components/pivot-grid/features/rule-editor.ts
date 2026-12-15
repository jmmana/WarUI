/** PIVO-A06-F17: conditional formatting rule editor. */
import { css, nothing, type TemplateResult } from 'lit';
import type { WarPivotGrid } from '../war-pivot-grid.js';
import type { WarPivotGridConditionalRule } from '../pivot-rules.js';
import { renderRuleEditor } from '../pivot-rule-editor.js';

interface RuleDraft {
  rules: WarPivotGridConditionalRule[];
  error?: string;
}

export function render(
  host: WarPivotGrid,
  d: RuleDraft | undefined,
  apply: () => void,
): TemplateResult | typeof nothing {
  if (!d) return nothing;
  return renderRuleEditor({
    draft: d.rules,
    options: host.ruleEditor ?? {},
    locale: host.locale,
    error: d.error,
    requireDescription: !!host.conditionalA11y?.enabled,
    onChange: (i, patch) => {
      const r = d.rules[i];
      if (r) d.rules[i] = { ...r, ...patch } as WarPivotGridConditionalRule;
      d.error = undefined;
      host.requestUpdate();
    },
    onAdd: () => {
      d.rules.push({
        id: `rule-${d.rules.length}`,
        type: 'threshold',
        operator: 'gt',
        value: 0,
      });
      host.requestUpdate();
    },
    onRemove: (i) => {
      d.rules.splice(i, 1);
      host.requestUpdate();
    },
    onMove: (i, delta) => {
      const j = i + delta;
      if (j < 0 || j >= d.rules.length) return;
      const [r] = d.rules.splice(i, 1);
      if (r) d.rules.splice(j, 0, r);
      d.rules.forEach((x, k) => (x.priority = d.rules.length - k));
      host.requestUpdate();
    },
    onApply: () => apply(),
    onCancel: () => host.closeRuleEditor(),
  });
}

export const styles = css`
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
