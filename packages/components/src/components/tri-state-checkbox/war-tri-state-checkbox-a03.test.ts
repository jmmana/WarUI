import { describe, expect, it } from 'vitest';
import './war-tri-state-checkbox.js';
import type { WarTriStateCheckbox } from './war-tri-state-checkbox.js';

function make(): WarTriStateCheckbox {
  const el = document.createElement('war-tri-state-checkbox');
  document.body.append(el);
  return el;
}

describe('WarTriStateCheckbox A03 forms and validation', () => {
  it('validates required with indeterminate option', () => {
    const el = make();
    el.required = true;
    expect(el.validity.valueMissing).toBe(true);
    el.setState('indeterminate');
    expect(el.checkValidity()).toBe(false);
    el.allowIndeterminateAsValid = true;
    expect(el.validity.valid).toBe(true);
    el.setState('checked');
    expect(el.validationMessage).toBe('');
  });
  it('supports custom validity, validator and war-invalid', () => {
    const el = make();
    const seen: unknown[] = [];
    el.addEventListener('war-invalid', (e) => seen.push((e as CustomEvent).detail));
    el.validator = (s) => (s === 'indeterminate' ? 'No mixed' : true);
    el.setState('indeterminate');
    expect(el.validationMessage).toBe('No mixed');
    expect(el.reportValidity()).toBe(false);
    expect(seen).toHaveLength(1);
    el.setState('checked');
    el.setCustomValidity('Bad');
    expect(el.validity.customError).toBe(true);
    expect(el.getFormSnapshot().valid).toBe(false);
  });
  it('restores state', () => {
    const el = make();
    el.formStateRestoreCallback('indeterminate');
    expect(el.getState()).toBe('indeterminate');
  });
});
