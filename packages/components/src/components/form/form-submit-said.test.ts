/** The Enter hint, Retry in the summary, the announcer and focus (F09, F16, F25, F19). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import { createMounted, setTyped } from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="name" value="Ana" /></label>
  <label>Note <textarea name="note"></textarea></label>
  <button type="submit">Send</button></form>`;

const create = (props: Partial<WarForm>, markup = MARKUP) =>
  createMounted({ afterSuccess: 'keep', ...props } as Partial<WarForm>, markup);
const get = (selector: string) =>
  document.querySelector<HTMLElement>(selector)!;
const getHint = () => document.querySelector('[data-war-enter-hint]');

afterEach(() => (document.body.innerHTML = ''));

describe('the Enter hint', () => {
  it('describes the button and the textarea for the modifier policy', async () => {
    await create({ enterKeySubmit: 'modifier' });
    const hint = getHint()!;
    expect(hint.textContent).toMatch(/^Press (Ctrl|Cmd)\+Enter to send\.$/);
    for (const selector of ['button', 'textarea'])
      expect(get(selector).getAttribute('aria-describedby')).toContain(hint.id);
  });

  it('follows the policy and your words, and can be off', async () => {
    const element = await create({});
    expect(getHint()).toBeNull();
    element.enterKeySubmit = 'lastField';
    expect(getHint()!.textContent).toContain('last field');
    element.enterSubmitHint = 'Enter sends';
    expect(getHint()!.textContent).toBe('Enter sends');
    element.enterSubmitHint = false;
    expect(getHint()).toBeNull();
    expect(get('button').hasAttribute('aria-describedby')).toBe(false);
  });
});

describe('Retry in the error summary', () => {
  it('sends again and moves focus to the first field', async () => {
    const onSubmit = vi
      .fn()
      .mockRejectedValueOnce(new Error('offline'))
      .mockResolvedValue('ok');
    const element = await create({ onSubmit, errorSummary: true });
    await element.submit();
    const find = () =>
      element.shadowRoot!.querySelector<HTMLButtonElement>(
        '[part="summary-retry"]',
      );
    await vi.waitFor(() => expect(find()).not.toBeNull());
    expect(find()!.textContent!.trim()).toBe('Try sending again');
    find()!.focus();
    find()!.click();
    await vi.waitFor(() => expect(onSubmit).toHaveBeenCalledTimes(2));
    await vi.waitFor(() => expect(document.activeElement).toBe(get('input')));
    expect(find()).toBeNull();
  });

  it('is not there after a check that fails', async () => {
    const element = await create(
      { errorSummary: true, onSubmit: vi.fn() },
      `<form><input name="name" required /><button type="submit">Send</button></form>`,
    );
    await element.submit();
    await element.updateComplete;
    expect(
      element.shadowRoot!.querySelector('[part="summary-retry"]'),
    ).toBeNull();
  });
});

describe('the announcer slot', () => {
  it('takes the texts of a send', async () => {
    const element = await create(
      { onSubmit: vi.fn() },
      `${MARKUP}<p slot="announcer"></p>`,
    );
    const own = get('[slot="announcer"]');
    expect(own.getAttribute('aria-live')).toBe('polite');
    expect(
      element.shadowRoot!.querySelector('slot[name="announcer"]'),
    ).not.toBeNull();
    await element.submit();
    expect(own.textContent).toBe('Changes saved.');
  });
});

describe('after a send', () => {
  it('focuses the first field when asked', async () => {
    const element = await create({
      onSubmit: vi.fn(),
      focusAfterSuccess: 'first',
    });
    get('button').focus();
    await element.submit();
    await vi.waitFor(() => expect(document.activeElement).toBe(get('input')));
  });

  it('focuses the message a selector names', async () => {
    const element = await create(
      { onSubmit: vi.fn(), focusAfterSuccess: '#done' },
      `${MARKUP}<p id="done">Saved</p>`,
    );
    await element.submit();
    await vi.waitFor(() => expect(document.activeElement).toBe(get('#done')));
  });

  it('leaves fields untouched with touchAllOnSubmit false', async () => {
    const element = await create({
      touchAllOnSubmit: false,
      onSubmit: vi.fn(),
    });
    await element.submit();
    expect(element.getFieldState('name').touched).toBe(false);
    await setTyped('[name=name]', 'Eva');
    element.touchAllOnSubmit = true;
    await element.submit();
    expect(element.getFieldState('note').touched).toBe(true);
  });

  it('says that there is nothing to send', async () => {
    const onSubmit = vi.fn();
    const element = await create({
      onSubmit,
      submitMode: 'dirty',
      emptyDirtySubmit: 'skip',
    });
    await element.submit();
    expect(onSubmit).not.toHaveBeenCalled();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain('No changes to save.'),
    );
  });
});
