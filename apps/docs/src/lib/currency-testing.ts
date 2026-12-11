export type TestFramework =
  'react' | 'angular' | 'vue' | 'blazor' | 'playwright' | 'plain';

/** Test recipes per framework. They use the helpers and never internal markup. */
export const currencyTestRecipes: Record<TestFramework, string> = {
  plain: `import { warCurrencyTestUtils as utils } from '@warlockcode/warui/testing';

const field = document.querySelector('war-currency-input')!;
await utils.typeAmount(field, '1234.5');
expect(utils.amount(field)).toBe('1234.50');
expect(utils.text(field)).toContain('1,234.50');`,
  react: `import { render, screen } from '@testing-library/react';
import { warCurrencyTestUtils as utils } from '@warlockcode/warui/testing';

render(<WarCurrencyInput label="Total" currency="USD" />);
const field = screen.getByRole('group', { name: 'Total' }).closest('war-currency-input')!;
await utils.typeAmount(field, '1234.5');
expect(utils.amount(field)).toBe('1234.50');`,
  angular: `import { TestBed } from '@angular/core/testing';
import { warCurrencyTestUtils as utils } from '@warlockcode/warui/testing';

const fixture = TestBed.createComponent(CheckoutComponent);
const field = fixture.nativeElement.querySelector('war-currency-input');
await utils.typeAmount(field, '1234.5');
fixture.detectChanges();
expect(fixture.componentInstance.total).toBe(1234.5);`,
  vue: `import { mount } from '@vue/test-utils';
import { warCurrencyTestUtils as utils } from '@warlockcode/warui/testing';

const wrapper = mount(Checkout, { attachTo: document.body });
const field = wrapper.get('war-currency-input').element;
await utils.typeAmount(field, '1234.5');
expect(wrapper.vm.total).toBe(1234.5);`,
  blazor: `// bUnit: the wrapper has no browser, so test the binding through its callback.
var cut = ctx.Render<WarCurrencyInput>(p => p.Bind(c => c.Amount, total, v => total = v));
await cut.InvokeAsync(() => cut.Instance.ReceiveOnChange(JsonDocument.Parse("{\\"value\\":1234.5}").RootElement));
Assert.Equal(1234.5m, total);
// Playwright (end to end): use the helpers inside page.evaluate, see "playwright".`,
  playwright: `import { test, expect } from '@playwright/test';

test('types an amount', async ({ page }) => {
  await page.goto('/checkout');
  await page.evaluate(async () => {
    const { warCurrencyTestUtils: utils } = await import('@warlockcode/warui/testing');
    await utils.typeAmount(document.querySelector('war-currency-input')!, '1234.5');
  });
  await expect(page.getByLabel('Total')).toHaveValue(/1,234\\.50/);
});`,
};

export const currencyTestHelpers = [
  'typeAmount',
  'setAmount',
  'chooseCurrency',
  'text',
  'amount',
  'error',
  'calculate',
] as const;
