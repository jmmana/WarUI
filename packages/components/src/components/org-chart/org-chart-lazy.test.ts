import { afterEach, expect, test } from 'vitest';
import './war-org-chart.js';

afterEach(() => {
  document.body.innerHTML = '';
});

test('startEdit and startTour before their features load still take effect', async () => {
  const el = document.createElement('war-org-chart');
  el.data = [
    { id: 'a', name: 'Ada' },
    { id: 'b', name: 'Bob', parent: 'a' },
  ];
  el.inlineEdit = true;
  document.body.append(el);
  (el as unknown as { performUpdate(): void }).performUpdate();
  el.startEdit('a');
  el.startTour([{ key: 'b', text: 'Report' }]);
  await el.updateComplete;
  expect(el.shadowRoot!.querySelector('.inline-edit')).not.toBeNull();
  expect(el.shadowRoot!.querySelector('[part="tour"]')).not.toBeNull();
});
