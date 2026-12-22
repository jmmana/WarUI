import { expect, test } from 'vitest';
import './war-combo-box.js';
import type { WarComboBox } from './war-combo-box.js';

test('the fast filter methods work before the feature has loaded', async () => {
  const box = document.createElement('war-combo-box') as WarComboBox;
  const errors: unknown[] = [];
  box.addEventListener('war-worker-error', (event) => errors.push(event));
  expect(box.filterBusyMs).toBe(0);
  expect(box.filterStats.workerOn).toBe(false);
  expect(box.indexProgress).toBe(1);
  box.terminateWorker();
  box.clearCaches();
  box.failWorker();
  expect(errors).toHaveLength(1);
  box.options = ['Apple', 'Banana'];
  box.memoizeFilter = true;
  document.body.append(box);
  await box.updateComplete;
  const input = box.shadowRoot!.querySelector('input')!;
  input.value = 'ban';
  input.dispatchEvent(new Event('input', { bubbles: true, composed: true }));
  await box.updateComplete;
  expect(box.lastFilter?.query).toBe('ban');
  box.remove();
});
