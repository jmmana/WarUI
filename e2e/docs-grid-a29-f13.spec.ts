import { expect, test, type Page } from '@playwright/test';

test.use({ baseURL: 'http://127.0.0.1:4321' });

const url = '/components/grid/GRID-A29-F13/';

const setExpression = async (page: Page, text: string) => {
  const input = page.getByLabel('Total expression');
  await input.fill(text);
  return input;
};

test('valid expressions update the computed column live', async ({ page }) => {
  await page.goto(url);
  const keyboard = page.getByRole('row', { name: /Keyboard/u });
  await expect(keyboard).toContainText('90');
  await setExpression(page, 'IF(stock < 5, "low", "ok")');
  await expect(keyboard.getByRole('gridcell').last()).toHaveText('ok');
  await expect(
    page.getByRole('row', { name: /Mouse/u }).getByRole('gridcell').last(),
  ).toHaveText('low');
  await setExpression(page, 'price / stock');
  await expect(
    page
      .getByRole('row', { name: /USB cable/u })
      .getByRole('gridcell')
      .last(),
  ).toHaveText('#DIV/0!');
});

test('escape attempts fail parsing with a positioned error tied to the editor', async ({
  page,
}) => {
  await page.goto(url);
  const input = await setExpression(page, 'constructor.constructor("x")()');
  await expect(page.getByRole('alert')).toContainText('is not allowed');
  await expect(page.getByRole('alert')).toContainText('line 1, column 1');
  await expect(input).toHaveAttribute('aria-invalid', 'true');
  await expect(input).toHaveAttribute(
    'aria-describedby',
    'war-grid-expression-error',
  );
  await expect(
    page
      .getByRole('row', { name: /Keyboard/u })
      .getByRole('gridcell')
      .last(),
  ).toHaveText('#NAME?');
  await setExpression(page, 'window');
  await expect(page.getByRole('alert')).toContainText('Unknown field "window"');
  await setExpression(page, 'price * qty');
  await expect(input).not.toHaveAttribute('aria-invalid', 'true');
});

test('exceeding a limit names the limit', async ({ page }) => {
  await page.goto(url);
  await page
    .getByLabel('Expression preset')
    .selectOption({ label: 'Deep nesting' });
  await expect(page.getByRole('alert')).toContainText('Limit hit: maxDepth');
  await page.getByLabel('Expression preset').selectOption('price * qty');
  await page.getByLabel('maxLength').fill('5');
  await expect(page.getByRole('alert')).toContainText('Limit hit: maxLength');
});

test('the function allowlist is enforced', async ({ page }) => {
  await page.goto(url);
  await page.getByLabel('Allowed functions (comma-separated)').fill('ROUND');
  await setExpression(page, 'IF(stock < 5, 1, 2)');
  await expect(page.getByRole('alert')).toContainText('IF is not allowed');
});

test('the AST viewer is a keyboard-navigable tree', async ({ page }) => {
  await page.goto(url);
  await setExpression(page, 'price * qty');
  const tree = page.getByRole('tree', { name: 'Expression syntax tree' });
  const root = tree.getByRole('treeitem', { name: /binary \*/u });
  await root.focus();
  await page.keyboard.press('ArrowDown');
  await expect(
    tree.getByRole('treeitem', { name: 'field price' }),
  ).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(root).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(root).toHaveAttribute('aria-expanded', 'false');
});

test('works on a page whose CSP forbids eval', async ({ page }) => {
  // A parser-inserted probe runs with page privileges (scripts injected by the
  // test runner are exempt from CSP, so they cannot prove the policy).
  const probe =
    "try { eval('1'); document.documentElement.dataset.evalProbe = 'allowed'; } catch { document.documentElement.dataset.evalProbe = 'blocked'; }";
  await page.route(`**${url}`, async (route) => {
    const response = await route.fetch();
    const headers = { ...response.headers() };
    delete headers['content-length'];
    headers['content-security-policy'] =
      "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:; object-src 'none'; base-uri 'none'";
    const body = (await response.text()).replace(
      '</head>',
      `<script>${probe}</script></head>`,
    );
    await route.fulfill({ response, headers, body });
  });
  await page.goto(url);
  // The policy is in force: string evaluation is refused in this document.
  await expect(page.locator('html')).toHaveAttribute(
    'data-eval-probe',
    'blocked',
  );
  await setExpression(page, 'ROUND(price * qty * 1.16, 2)');
  await expect(
    page
      .getByRole('row', { name: /Keyboard/u })
      .getByRole('gridcell')
      .last(),
  ).toHaveText('104.4');
  await setExpression(page, 'IF(stock < 5, "low", "ok")');
  await expect(
    page.getByRole('row', { name: /Mouse/u }).getByRole('gridcell').last(),
  ).toHaveText('low');
});
