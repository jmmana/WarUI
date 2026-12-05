import { expect, test } from '@playwright/test';

test('WarTriStateCheckbox cycles with Space, submits mapped values and resets natively', async ({
  page,
}) => {
  await page.goto('/e2e/fixtures/war-element.html');
  await page.evaluate(async () => {
    await customElements.whenDefined('war-tri-state-checkbox');
    document.body.innerHTML = `<form>
      <war-tri-state-checkbox name="access" label="Project access" default-state="indeterminate"
        checked-value="ALL" indeterminate-value="PARTIAL"></war-tri-state-checkbox>
      <button type="reset">Reset form</button>
    </form>`;
  });
  const checkbox = page.getByRole('checkbox', { name: 'Project access' });
  await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
  await checkbox.focus();
  await page.keyboard.press('Space');
  await expect(checkbox).toHaveAttribute('aria-checked', 'true');
  const submitted = () =>
    page
      .locator('form')
      .evaluate((form) => new FormData(form as HTMLFormElement).get('access'));
  expect(await submitted()).toBe('ALL');
  await page.getByRole('button', { name: 'Reset form' }).click();
  await expect(checkbox).toHaveAttribute('aria-checked', 'mixed');
  expect(await submitted()).toBe('PARTIAL');
});
