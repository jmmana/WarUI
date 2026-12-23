import { expect, it, vi } from 'vitest';
import './war-gantt-chart.js';

it('keeps a first click and a first key while their code loads', async () => {
  const element = document.createElement('war-gantt-chart');
  element.tasks = [
    { id: 'p', name: 'Phase' },
    { id: 'a', parentId: 'p', name: 'Design', start: '2027-03-01' },
  ];
  document.body.append(element);
  await element.updateComplete;
  const root = element.shadowRoot!;
  const rows = () =>
    root.querySelectorAll('[role=treegrid] [role=row][data-id]');
  const cell = root.querySelector<HTMLElement>('.row[data-id="p"] .name')!;
  const key = new KeyboardEvent('keydown', {
    key: 'ArrowLeft',
    bubbles: true,
    composed: true,
    cancelable: true,
  });
  cell.dispatchEvent(key);
  expect(key.defaultPrevented).toBe(true);
  await vi.waitFor(() => expect(rows()).toHaveLength(1));
  root.querySelector<HTMLElement>('[data-toggle="p"]')!.click();
  await vi.waitFor(() => expect(rows()).toHaveLength(2));
});
