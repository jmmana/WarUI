import { type WarPasswordInputRule, passwordPolicies, type WarPasswordInputClass, classCheck, isCommon, hasRepeat, hasSequence, hasPersonal, type WarPasswordInputEstimate, estimatePassword } from './strength.js';
import type { WarPasswordInputDiagnostics } from './password-input-types.js';
import { getPasswordInputHost } from './password-input-host.js';
import { PasswordInputBaseLocking } from './password-input-base-locking.js';

/** Rules, strength measuring and diagnostics of the password input. */
export abstract class PasswordInputBaseRules extends PasswordInputBaseLocking {
  /**
   * Requirements of the current value, from the policy and the properties.
   * @exception sync-public-contract: public getter WarPasswordInput.rules is read synchronously by callers and the validity check.
   */
  get rules(): WarPasswordInputRule[] {
    const host = getPasswordInputHost(this);
    const preset = host.policy ? passwordPolicies[host.policy] : undefined;
    const value = host.value;
    const length = [...value].length;
    const rules: WarPasswordInputRule[] = [];
    const min = host.minLength || preset?.minLength || 0;
    if (min > 0) rules.push({ id: 'length', met: length >= min, count: min });
    if (host.maxLength > 0)
      rules.push({
        id: 'max',
        met: length <= host.maxLength,
        count: host.maxLength,
      });
    const classes = new Set([
      ...(preset?.classes ?? []),
      ...(host.requireClasses
        .split(/[\s,]+/)
        .filter(Boolean) as WarPasswordInputClass[]),
    ]);
    for (const id of ['lower', 'upper', 'number', 'symbol'] as const)
      if (classes.has(id)) rules.push({ id, met: classCheck(value, id) });
    if (host.checkCommon || preset?.common || host.breachCheck)
      rules.push({
        id: 'common',
        met:
          !!value &&
          !isCommon(value, host.blocklist) &&
          host.check !== 'found' &&
          host.check !== 'checking',
      });
    if (host.checkPatterns || preset?.patterns)
      rules.push(
        { id: 'repeated', met: !!value && !hasRepeat(value) },
        { id: 'sequence', met: !!value && !hasSequence(value) },
      );
    if (host.personalData.length)
      rules.push({
        id: 'personal',
        met: !!value && !hasPersonal(value, host.personalData),
      });
    return rules;
  }


  private ruleText(rule: WarPasswordInputRule): string {
    const host = getPasswordInputHost(this);
    const name = rule.id[0]!.toUpperCase() + rule.id.slice(1);
    return host.text(`passwordRule${name}`, { count: rule.count ?? 0 });
  }


  /** Estimates the strength of the current value with the configured estimator. @exception default-path */
  private measure(): WarPasswordInputEstimate {
    const host = getPasswordInputHost(this);
    try {
      const result = (host.estimator ?? estimatePassword)(host.value);
      if (Number.isFinite(result.score) && Number.isFinite(result.bits))
        return {
          score: Math.min(4, Math.max(0, Math.round(result.score))),
          bits: Math.max(0, Math.round(result.bits)),
        };
    } catch {
      // A broken estimator must not break the field; the error is not logged
      // because it may quote the password.
    }
    return estimatePassword(host.value);
  }


  /**
   * Current score from 0 to 4.
   * @exception sync-public-contract: public getter WarPasswordInput.score is read synchronously by callers.
   */
  get score(): number {
    return this.measure().score;
  }


  /**
   * State snapshot for tests and support. It never contains the password.
   * @exception sync-public-contract: public method WarPasswordInput.diagnostics() returns its result to the caller at once.
   */
  diagnostics(): WarPasswordInputDiagnostics {
    const host = getPasswordInputHost(this);
    return {
      filled: !!host.value,
      valid: !host.validationMessage,
      score: this.score,
      visible: host.type === 'text',
      locked: this.locked,
      check: host.check,
      unmet: this.rules.filter((rule) => !rule.met).map((rule) => rule.id),
    };
  }
}
