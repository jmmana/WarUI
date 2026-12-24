import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  createMounted,
  emitSubmit,
  setTyped,
  updateSettled,
} from './war-form-test-kit.js';

const markup = `<form id="f">
<div><label for="a">Alpha</label><input name="a" id="a"></div>
<details><summary>More</summary><label for="b">Beta</label><input name="b" id="b"></details>
<fieldset data-war-group="pair" id="pair"><legend>Pair</legend><input name="c" id="c"></fieldset>
<button type="submit">Send</button></form>`;

const props = {
  fields: {
    a: { rules: { required: true } },
    b: { rules: { required: true } },
    c: { rules: { maxLength: { value: 1, severity: 'warning' as const } } },
  },
  groups: { pair: { validators: [() => 'The pair is wrong.'] } },
  formValidators: [() => 'The form is wrong.'],
};

type Form = Awaited<ReturnType<typeof createMounted>>;
const getSummary = (form: Form) =>
  form.shadowRoot!.querySelector<HTMLElement>('.summary');
const getLinks = (root: ParentNode) => [
  ...root.querySelectorAll<HTMLAnchorElement>('a'),
];

describe('war-form error summary', () => {
  afterEach(() => (document.body.innerHTML = ''));

  it('lists the errors in page order, takes focus and lets go as they are fixed', async () => {
    const form = await createMounted(
      { ...props, errorSummary: { enabled: true, includeWarnings: true } },
      markup,
    );
    await setTyped('#c', 'xx');
    await emitSubmit();
    await updateSettled();
    const summary = getSummary(form)!;
    expect(summary.getAttribute('role')).toBe('region');
    expect(summary.getAttribute('tabindex')).toBe('-1');
    expect(form.shadowRoot!.activeElement).toBe(summary);
    const titles = [...summary.querySelectorAll('h2')].map((h) =>
      h.textContent?.trim(),
    );
    expect(titles).toEqual(['There are 4 problems', 'There is 1 warning']);
    const texts = getLinks(summary).map((a) => a.textContent?.trim());
    // A message of the whole form is text, not a link.
    expect(summary.querySelector('li')!.textContent.trim()).toBe(
      'The form is wrong.',
    );
    expect(texts[0]).toMatch(/^Alpha: /);
    expect(texts[1]).toMatch(/^Beta: /);
    expect(texts[2]).toBe('Pair: The pair is wrong.');
    expect(form.summary!.map((item) => item.path)).toEqual([
      '',
      'a',
      'b',
      '@pair',
      'c',
    ]);
    await setTyped('#a', 'ok');
    await updateSettled();
    expect(form.summary!.map((item) => item.path)).not.toContain('a');
  });

  it('moves focus from a link to the field or the first of its group', async () => {
    const form = await createMounted({ ...props, errorSummary: true }, markup);
    const seen = vi.fn<(event: Event) => void>();
    form.addEventListener('war-form-summary-link', seen);
    await emitSubmit();
    const [, beta, pair] = getLinks(getSummary(form)!);
    beta!.click();
    expect(form.querySelector('details')!.open).toBe(true);
    expect(document.activeElement?.id).toBe('b');
    pair!.click();
    expect(document.activeElement?.id).toBe('c');
    expect(seen).toHaveBeenCalledTimes(2);
  });

  it('sits below the fields when asked, and is not there without errors', async () => {
    const form = await createMounted(
      { errorSummary: { position: 'bottom' }, fields: props.fields },
      markup,
    );
    await setTyped('#a', 'x');
    form.querySelector<HTMLInputElement>('#b')!.value = 'y';
    await emitSubmit();
    expect(getSummary(form)).toBeNull();
    await setTyped('#a', '');
    await emitSubmit();
    expect(getSummary(form)!.classList.contains('bottom')).toBe(true);
    expect(form.hasAttribute('data-war-summary-below')).toBe(true);
  });

  it('can be placed by the page as war-form-error-summary', async () => {
    const form = await createMounted(
      { fields: props.fields },
      `${markup}<war-form-error-summary></war-form-error-summary>`,
    );
    await emitSubmit();
    await updateSettled();
    const own = form.querySelector('war-form-error-summary')!;
    expect(getLinks(own.shadowRoot!)).toHaveLength(2);
    expect(own.shadowRoot!.activeElement?.className).toContain('summary');
    expect(getSummary(form)).toBeNull();
  });
});
