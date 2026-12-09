import { afterEach, expect, test } from 'vitest';
import './war-button.js';
import type { WarButton } from './war-button.js';
import { auditWarButtonA11y } from './button-testing.js';

async function make(html: string): Promise<WarButton> {
  document.body.innerHTML = `${html}<input id="next" />`;
  const button = document.querySelector('war-button') as WarButton;
  await button.updateComplete;
  return button;
}

afterEach(() => document.body.replaceChildren());

test('focus moves to the fallback on disable and on removal', async () => {
  for (const act of ['disable', 'remove']) {
    const button = await make(
      '<war-button focus-fallback="next">Go</war-button>',
    );
    button.dispatchEvent(new FocusEvent('focusin', { bubbles: true }));
    if (act === 'disable') button.disabled = true;
    else button.remove();
    await button.updateComplete;
    await Promise.resolve();
    expect(document.activeElement?.id, act).toBe('next');
  }
});

test('motion reflects for the reduced-motion styles', async () => {
  const button = await make('<war-button motion="reduce">Go</war-button>');
  expect(button.getAttribute('motion')).toBe('reduce');
});

test('audit reports label-in-name and missing names', async () => {
  const bad = await make('<war-button aria-label="Remove">Delete</war-button>');
  expect((await auditWarButtonA11y(bad)).map((i) => i.code)).toContain(
    'label-not-in-name',
  );
  const unnamed = await make('<war-button icon-only></war-button>');
  expect((await auditWarButtonA11y(unnamed)).map((i) => i.code)).toContain(
    'missing-name',
  );
  const good = await make('<war-button>Save</war-button>');
  expect(await auditWarButtonA11y(good)).toEqual([]);
});
