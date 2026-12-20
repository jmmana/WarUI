import { provideFeature } from '../../base/features.js';
import type { PivotGridHost } from './pivot-grid-host.js';
import { diffRules } from './pivot-rule-editor.js';
import type { WarPivotGrid } from './war-pivot-grid.js';

/** Executes openRuleEditor for WarPivotGrid. */
export function openRuleEditor(host: PivotGridHost): void {
  if (!host.ruleEditor?.enabled) return;
  host.ruleDraft = {
    rules: host.conditionalRules.map((r) => ({ ...r })),
    before: host.conditionalRules,
    opener: host.activeInside(),
  };
  host.ruleEditorFocus = true;
  host.requestUpdate();
}

/** Executes closeRuleEditor for WarPivotGrid. */
export function closeRuleEditor(host: PivotGridHost): void {
  const opener = host.ruleDraft?.opener;
  host.ruleDraft = undefined;
  host.requestUpdate();
  void host.updateComplete.then(() =>
    (opener as HTMLElement | null)?.focus?.(),
  );
}

/** Executes applyRuleDraft for WarPivotGrid. */
export function applyRuleDraft(host: PivotGridHost): void {
  const d = host.ruleDraft;
  if (!d) return;
  if (host.conditionalA11y?.enabled) {
    const bad = d.rules.find((r) => r.enabled !== false && !r.description);
    if (bad) {
      d.error = 'Every rule needs a description in accessible mode.';
      host.requestUpdate();
      return;
    }
  }
  const diff = diffRules(d.before, d.rules);
  const ok = host.emit(
    'before-rule-change',
    { rules: d.rules, previous: d.before, diff },
    { cancelable: true },
  );
  if (ok === false) return;
  host.conditionalRules = d.rules;
  host.emit('rules-change', { rules: d.rules, diff });
  host.closeRuleEditor();
}

/** Executes showRuleLegend for WarPivotGrid. */
export function handleShowRuleLegend(host: PivotGridHost): void {
  if (!host.feature('legend') && !host.legendLoad) {
    host.legendLoad = import('./features/legend.js')
      .then((module) => {
        provideFeature((host.constructor as unknown as typeof WarPivotGrid).features.legend, module);
      })
      .finally(() => {
        host.legendLoad = undefined;
      });
  }
  host.legendOpen = true;
  host.requestUpdate();
}

/** Executes hideRuleLegend for WarPivotGrid. */
export function handleHideRuleLegend(host: PivotGridHost): void {
  host.legendOpen = false;
  host.requestUpdate();
}
