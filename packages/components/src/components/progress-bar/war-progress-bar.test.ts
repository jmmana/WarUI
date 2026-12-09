// @vitest-environment happy-dom
import { afterEach, expect, test } from 'vitest';
import { WarProgressBar } from './war-progress-bar.js';

async function mount(props: Partial<WarProgressBar> = {}) {
  const element = document.createElement('war-progress-bar') as WarProgressBar;
  Object.assign(element, props);
  document.body.append(element);
  await element.updateComplete;
  return element;
}
const find = (element: WarProgressBar, selector: string) =>
  element.shadowRoot?.querySelector<HTMLElement>(selector);
const bar = (element: WarProgressBar) =>
  find(element, '[role="progressbar"]') as HTMLElement;

afterEach(() => document.body.replaceChildren());

test('PROG-A01-F01 shows a determinate value', async () => {
  const element = await mount({ value: 40 });
  expect(bar(element).getAttribute('aria-valuenow')).toBe('40');
  expect(find(element, '.fill')?.style.getPropertyValue('inline-size')).toBe(
    '40%',
  );
});

test('PROG-A01-F02 omits the value when indeterminate', async () => {
  const element = await mount({ indeterminate: true });
  expect(bar(element).hasAttribute('aria-valuenow')).toBe(false);
  expect(bar(element).hasAttribute('data-indeterminate')).toBe(true);
});

test('PROG-A01-F03 honors a custom range and clamps', async () => {
  const element = await mount({ min: 10, max: 20, value: 15 });
  expect(bar(element).getAttribute('aria-valuetext')).toBe('50%');
  element.value = 99;
  await element.updateComplete;
  expect(bar(element).getAttribute('aria-valuenow')).toBe('20');
});

test('PROG-A01-F07 shows a failed state and keeps the value', async () => {
  const element = await mount({
    value: 42,
    status: 'error',
    errorMessage: 'Upload failed',
  });
  expect(find(element, '.status')?.textContent).toContain('Upload failed');
  expect(bar(element).getAttribute('aria-valuenow')).toBe('42');
});

test('PROG-A07-F01 has the progressbar role and a name', async () => {
  expect(bar(await mount()).getAttribute('aria-label')).toBe('Progress');
  const named = await mount({ label: 'Upload' });
  expect(bar(named).getAttribute('aria-label')).toBe('Upload');
});

test('PROG-A07-F04 announces quarters and failures only', async () => {
  const element = await mount();
  const live = async (props: Partial<WarProgressBar>) => {
    Object.assign(element, props);
    await element.updateComplete;
    return find(element, '[role="status"]')?.textContent?.trim();
  };
  expect(await live({ value: 10 })).toBe('');
  expect(await live({ value: 30 })).toBe('30%');
  expect(await live({ value: 31 })).toBe('30%');
  expect(await live({ value: 100 })).toBe('Complete');
  expect(await live({ status: 'error' })).toBe('Progress failed');
});

test('PROG-A08-F02 paints only with theme tokens', () => {
  const css = (WarProgressBar.styles as unknown as { cssText: string }[])
    .map((sheet) => sheet.cssText)
    .join('\n');
  expect(css).toContain('var(--war-color-primary)');
  expect(css).toContain('var(--war-color-danger)');
});
