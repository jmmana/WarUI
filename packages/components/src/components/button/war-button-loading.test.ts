import type { CSSResultGroup } from 'lit';
import { afterEach, expect, test, vi } from 'vitest';
import { WarButton } from './war-button.js';

function cssText(group: CSSResultGroup): string {
  if (Array.isArray(group)) return group.map((item) => cssText(item)).join('\n');
  if (group instanceof CSSStyleSheet)
    return Array.from(group.cssRules, (rule) => rule.cssText).join('\n');
  return group.cssText;
}

async function add(
  attributes: Record<string, string> = {},
  text = 'Save changes',
): Promise<WarButton> {
  const button = new WarButton();
  button.textContent = text;
  for (const [name, value] of Object.entries(attributes))
    button.setAttribute(name, value);
  document.body.append(button);
  await button.updateComplete;
  return button;
}

function base(button: WarButton): HTMLButtonElement {
  const native = button.shadowRoot?.querySelector('button');
  if (!native) throw new Error('no button');
  return native;
}

function label(button: WarButton): HTMLElement {
  const found = button.shadowRoot?.querySelector<HTMLElement>('[part=label]');
  if (!found) throw new Error('no label');
  return found;
}

afterEach(() => {
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

// SPIN-A03-F06 Button loading state
test('the width is preserved while loading and released afterwards', async () => {
  const button = await add();
  vi.spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 132,
  } as DOMRect);
  button.loading = true;
  await button.updateComplete;
  expect(base(button).style.inlineSize).toBe('132px');
  expect(base(button).hasAttribute('data-locked')).toBe(true);
  button.loading = false;
  await button.updateComplete;
  expect(base(button).style.inlineSize).toBe('');
  expect(base(button).hasAttribute('data-locked')).toBe(false);
});

test('preserve-width="false" lets the button resize', async () => {
  const button = await add({ 'preserve-width': 'false' });
  vi.spyOn(HTMLButtonElement.prototype, 'getBoundingClientRect').mockReturnValue({
    width: 132,
  } as DOMRect);
  button.loading = true;
  await button.updateComplete;
  expect(base(button).style.inlineSize).toBe('');
});

test('clicks are ignored while loading and the button keeps focus and the busy state', async () => {
  const button = await add({ loading: '' });
  const click = vi.fn();
  button.addEventListener('war-click', click);
  base(button).focus();
  base(button).click();
  base(button).click();
  expect(click).not.toHaveBeenCalled();
  expect(base(button).getAttribute('aria-busy')).toBe('true');
  expect(base(button).disabled).toBe(false);
  expect(base(button).getAttribute('aria-disabled')).toBe('true');
  expect(button.shadowRoot?.activeElement).toBe(base(button));
});

test('the label can stay, hide or change while loading', async () => {
  const button = await add({ loading: '' });
  expect(label(button).querySelector('slot')).not.toBeNull();
  expect(label(button).hasAttribute('data-hidden')).toBe(false);

  button.labelWhileLoading = 'hide';
  await button.updateComplete;
  expect(label(button).hasAttribute('data-hidden')).toBe(true);
  expect(base(button).getAttribute('aria-label')).toBe('Save changes');

  button.labelWhileLoading = 'replace';
  button.loadingText = 'Saving…';
  await button.updateComplete;
  expect(label(button).textContent?.trim()).toBe('Saving…');
  expect(label(button).querySelector('slot')).toBeNull();

  button.loadingText = '';
  await button.updateComplete;
  expect(label(button).querySelector('slot')).not.toBeNull();

  button.loadingText = 'Saving…';
  button.loading = false;
  await button.updateComplete;
  expect(label(button).querySelector('slot')).not.toBeNull();
  expect(label(button).hasAttribute('data-hidden')).toBe(false);
});

test('an icon-only button keeps its explicit name while the label is hidden', async () => {
  const button = await add({ 'icon-only': '', label: 'Save', 'label-while-loading': 'hide', loading: '' }, '💾');
  expect(base(button).getAttribute('aria-label')).toBe('Save');
  expect(button.shadowRoot?.querySelector('[part=spinner]')).not.toBeNull();
});

test('a label with no room beside the spinner leaves only the spinner', async () => {
  const size = (kept: number, content: number) => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(content);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue({ width: kept } as DOMRect);
  };
  for (const [content, placement] of [
    [100, 'start'],
    [126, 'center'],
  ] as const) {
    size(100, content);
    const button = await add();
    button.loading = true;
    await button.updateComplete;
    await vi.waitFor(() => expect(base(button).getAttribute('data-spinner-placement')).toBe(placement));
    expect(button.textContent).not.toBe('');
    button.remove();
    vi.restoreAllMocks();
  }
});
