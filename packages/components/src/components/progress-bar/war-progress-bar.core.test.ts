import { afterEach, expect, it } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';

afterEach(() => document.body.replaceChildren());

it('renders the core with no feature loaded', async () => {
  const bar = new WarProgressBar();
  bar.value = 40;
  bar.label = 'Upload';
  document.body.append(bar);
  await bar.updateComplete;
  const track = bar.shadowRoot!.querySelector('[role="progressbar"]')!;
  expect(track.getAttribute('aria-valuenow')).toBe('40');
  expect(bar.shadowRoot!.querySelector('[part~="fill"]')).not.toBeNull();
  for (const selector of ['.meta', '.legend', '.actions', 'svg', '.marker'])
    expect(bar.shadowRoot!.querySelector(selector)).toBeNull();
});
