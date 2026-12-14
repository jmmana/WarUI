import {
  warResizableBoxExample,
  drag,
  size,
} from '../../lib/resizable-box-example.js';

const RECIPE =
  "import { test, expect } from '@playwright/test';\n\ntest('resizes with the keyboard', async ({ page }) => {\n  const handle = page.getByRole('separator', { name: /east/i });\n  await handle.focus();\n  await page.keyboard.press('ArrowRight');\n  await expect(handle).toHaveAttribute('aria-valuenow', /\\d+/);\n});";

export default warResizableBoxExample(
  'RESI-A09-F12',
  'End-to-end Playwright & Cypress recipes',
  'The recipe finds handles by role and name, never by internal classes.',
  {
    setup: async (demo) => {
      const { s, log, button, stage, el } = demo;
      await s.updateComplete;
      stage.append(el('pre', RECIPE));
      button('Run the recipe steps', async () => {
        const handle =
          s.shadowRoot!.querySelector<HTMLElement>('[role="separator"]')!;
        log(`found by role: ${handle.getAttribute('aria-label')}`);
        const before = size(s);
        await drag(s, 'e', 40, 0);
        log(`resized ${before} -> ${size(s)}`);
      });
    },
    code: RECIPE,
  },
);
