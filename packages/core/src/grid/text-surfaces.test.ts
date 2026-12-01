import { expect, it } from 'vitest';
import { attachGridTooltip, renderGridOverlayText } from './text-surfaces.js';

it('exposes raw tooltip strings as keyboard-reachable descriptions', () => {
  const anchor = document.createElement('th');
  const text = '<img src="invalid"> &lt;b&gt;';
  document.body.append(anchor);
  anchor.setAttribute('aria-describedby', 'existing');
  const dispose = attachGridTooltip(anchor, text);
  const tooltip = anchor.querySelector('[role="tooltip"]');
  expect(tooltip?.textContent).toBe(text);
  expect(tooltip?.children).toHaveLength(0);
  expect(anchor.getAttribute('aria-describedby')).toBe(
    `existing ${tooltip?.id}`,
  );
  expect(anchor.tabIndex).toBe(0);
  anchor.dispatchEvent(new Event('focus'));
  expect(tooltip).not.toHaveProperty('hidden', true);
  dispose();
  expect(anchor.getAttribute('aria-describedby')).toBe('existing');
  expect(anchor.tabIndex).toBe(-1);
  anchor.remove();
});

it('renders overlays as literal polite status text', () => {
  const overlay = document.createElement('div');
  renderGridOverlayText(overlay, '<b>Loading</b>\nالآن');
  expect(overlay.textContent).toBe('<b>Loading</b>\nالآن');
  expect(overlay.children).toHaveLength(0);
  expect(overlay.getAttribute('role')).toBe('status');
  expect(overlay.getAttribute('aria-live')).toBe('polite');
});
