import { afterEach, expect, test } from 'vitest';
import type { WarDiagram } from './war-diagram.js';
import './war-diagram.js';

afterEach(() => document.body.replaceChildren());

test('DIAG-A01 the zoom bar shows the level once', async () => {
  const element = document.body.appendChild(
    document.createElement('war-diagram') as WarDiagram,
  );
  await element.updateComplete;
  element.zoomAt(2);
  await element.updateComplete;
  // The number field is the one visible level; the live text is for readers.
  const toolbar = element.shadowRoot!.querySelector('.toolbar')!;
  expect(toolbar.querySelector<HTMLInputElement>('.zoom-value')!.value).toBe(
    '200',
  );
  const live = toolbar.querySelector('[aria-live]')!;
  expect(live.textContent!.trim()).toBe('200%');
  expect(live.classList).toContain('sr-only');
});
