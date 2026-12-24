// Every option of war-form is one a page can assign: the type check says so.
import { describe, expect, it } from 'vitest';
import { WarFormOptions } from './war-form-options.js';
import { WarForm } from './war-form.js';

/** One assignment per option; a `readonly` option does not compile. */
const ASSIGN: Readonly<Record<string, (form: WarForm) => void>> = {
  initialValues: (form) => (form.initialValues = {}),
  defaultValues: (form) => (form.defaultValues = {}),
  touchOn: (form) => (form.touchOn = 'blur'),
  missingPaths: (form) => (form.missingPaths = 'create'),
  onValuesChange: (form) => (form.onValuesChange = null),
  onReset: (form) => (form.onReset = null),
  onBlur: (form) => (form.onBlur = null),
  onRestore: (form) => (form.onRestore = null),
  onInitialLoadError: (form) => (form.onInitialLoadError = null),
  onDraftRestored: (form) => (form.onDraftRestored = null),
  validators: (form) => (form.validators = {}),
  validateValues: (form) => (form.validateValues = null),
  schema: (form) => (form.schema = undefined),
  submitHandler: (form) => (form.submitHandler = null),
  messages: (form) => (form.messages = {}),
  validateOn: (form) => (form.validateOn = 'submit'),
  layout: (form) => (form.layout = 'vertical'),
  columns: (form) => (form.columns = 2),
  errorSummary: (form) => (form.errorSummary = true),
  errorFocus: (form) => (form.errorFocus = 'field'),
  fields: (form) => (form.fields = {}),
  isEqual: (form) => (form.isEqual = undefined),
  keepValuesOnUnmount: (form) => (form.keepValuesOnUnmount = true),
  arrayDirtyMode: (form) => (form.arrayDirtyMode = 'index'),
  history: (form) => (form.history = undefined),
  persist: (form) => (form.persist = undefined),
  locale: (form) => (form.locale = 'es'),
  // Options without a reactive property.
  submitBlockingSeverities: (form) =>
    (form.submitBlockingSeverities = ['error']),
  confirmWarnings: (form) => (form.confirmWarnings = true),
  defaultFieldMode: (form) => (form.defaultFieldMode = 'controlled'),
  defaultPrecedence: (form) => (form.defaultPrecedence = 'form-first'),
  createMissingContainers: (form) => (form.createMissingContainers = true),
  numericSegmentsCreateArrays: (form) =>
    (form.numericSegmentsCreateArrays = true),
  unmountPolicy: (form) => (form.unmountPolicy = 'keep-all'),
  pathEscapeChar: (form) => (form.pathEscapeChar = '~'),
  focusOnError: (form) => (form.focusOnError = true),
  focusOrder: (form) => (form.focusOrder = 'dom'),
  submitDisabled: (form) => (form.submitDisabled = true),
  validateDisabled: (form) => (form.validateDisabled = true),
  defaultTimeoutMs: (form) => (form.defaultTimeoutMs = 100),
};

describe('war-form options', () => {
  it('lists an assignment for every public reactive property', () => {
    const declared = { ...WarFormOptions.properties, ...WarForm.properties };
    const missing = Object.entries(declared)
      .filter(([, property]) => !('state' in property && property.state))
      .map(([name]) => name)
      .filter((name) => !Object.hasOwn(ASSIGN, name));
    expect(missing).toEqual([]);
  });

  it('takes every assignment', () => {
    const form = document.createElement('war-form');
    for (const assign of Object.values(ASSIGN)) assign(form);
    expect(form.columns).toBe(2);
  });
});
