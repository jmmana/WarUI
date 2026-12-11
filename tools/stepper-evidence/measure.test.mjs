import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  warStepperMeasureBytes,
  warStepperBudgetFailures,
} from './measure.mjs';
test('compression returns measured bytes, and budgets reject even one excess byte', () => {
  const bytes = warStepperMeasureBytes('stepper '.repeat(100));
  assert.equal(bytes.raw, 800);
  assert.ok(bytes.gzip < bytes.raw);
  assert.ok(bytes.brotli < bytes.raw);
  assert.deepEqual(
    warStepperBudgetFailures({ core: { gzip: 6 } }, { core: 6 }),
    [],
  );
  assert.equal(
    warStepperBudgetFailures({ core: { gzip: 7 } }, { core: 6 }).length,
    1,
  );
  assert.equal(warStepperBudgetFailures({}, { core: 6 }).length, 1);
});
