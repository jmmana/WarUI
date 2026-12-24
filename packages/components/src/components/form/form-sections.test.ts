import { afterEach, describe, expect, it, vi } from 'vitest';
import { createMounted, getField, updateSettled } from './war-form-test-kit.js';
import type { WarForm } from './war-form.js';

const fields = `<details data-war-section="Contact"><summary>Contact</summary>
<details data-war-section="Address"><summary>Address</summary>
<label>City <input name="city"></label><label>Zip <input name="zip"></label>
</details></details>
<div role="tablist"><button type="button" role="tab" id="tab-pay">Payment</button></div>
<div role="tabpanel" aria-labelledby="tab-pay" hidden><label>Card <input name="card"></label></div>
<button type="submit">Send</button>`;

const required = {
  city: { rules: { required: true } },
  zip: { rules: { required: true } },
};

const mount = async (props: Partial<WarForm> = {}) => {
  const form = await createMounted(
    { sectionErrorBadges: true, fields: required, ...props },
    fields,
  );
  const tab = getField<HTMLButtonElement>('#tab-pay');
  tab.addEventListener('click', () =>
    getField('[role="tabpanel"]').removeAttribute('hidden'),
  );
  return form;
};

const getName = (name: string) =>
  getField(`[data-war-section="${name}"] > summary`).textContent;

afterEach(() => document.body.replaceChildren());

describe('errors in closed sections (FORM-A05-F21)', () => {
  it('counts them on each header, in its name', async () => {
    const form = await mount();
    const seen = vi.fn<(found: object) => void>();
    form.addEventListener('war-form-errors-change', (event) =>
      seen(
        (event as CustomEvent<{ errorsBySection: object }>).detail
          .errorsBySection,
      ),
    );
    await form.validate();
    await updateSettled();
    expect(getName('Address')).toBe('Address2, 2 errors');
    expect(getName('Contact')).toBe('Contact2, 2 errors');
    expect(
      getField('summary [data-war-badge]').getAttribute('aria-hidden'),
    ).toBe('true');
    expect(Object.keys(seen.mock.lastCall![0])).toEqual(['Contact', 'Address']);
    await form.setValue('city', 'Cali');
    await form.validate();
    await updateSettled();
    expect(getName('Address')).toBe('Address1, 1 error');
  });
  it('takes the badges off, or writes none when not asked', async () => {
    const form = await mount({ sectionErrorBadges: false });
    await form.validate();
    await updateSettled();
    expect(getName('Address')).toBe('Address');
  });
  it('opens nested sections before a failed submit focuses', async () => {
    const form = await mount();
    await form.submit();
    await updateSettled();
    expect(document.querySelectorAll('details[open]')).toHaveLength(2);
    expect(document.activeElement?.getAttribute('name')).toBe('city');
  });
  it('clicks the tab of a hidden panel', async () => {
    const form = await mount({
      fields: { card: { rules: { required: true } } },
    });
    await form.submit();
    await updateSettled();
    expect(getField('[role="tabpanel"]').hidden).toBe(false);
    expect(document.activeElement?.getAttribute('name')).toBe('card');
  });
  it('waits for the hook of the page, even when it fails', async () => {
    const order: string[] = [];
    const form = await mount({
      revealSection: async (section) => {
        await new Promise((resolve) => setTimeout(resolve, 20));
        order.push(section.dataset['warSection']!);
        if (order.length === 1) throw new Error('no');
      },
    });
    getField('[name="zip"]').addEventListener('focus', () =>
      order.push('focus'),
    );
    await form.setFocus('zip');
    expect(order).toEqual(['Contact', 'Address', 'focus']);
  });
  it('leaves them closed with revealOnFocus false', async () => {
    const form = await mount({ revealOnFocus: false });
    await form.setFocus('zip');
    expect(document.querySelectorAll('details[open]')).toHaveLength(0);
  });
  it('lists them in the summary, whose link opens them', async () => {
    const form = await mount({ errorSummary: true, errorFocus: 'none' });
    await form.submit();
    await updateSettled();
    const links = form.shadowRoot!.querySelectorAll<HTMLAnchorElement>('li a');
    expect(links).toHaveLength(2);
    links[1]!.click();
    expect(document.querySelectorAll('details[open]')).toHaveLength(2);
    expect(document.activeElement?.getAttribute('name')).toBe('zip');
  });
  it('names a section by its header without the badge', async () => {
    document.body.innerHTML = '';
    const form = await createMounted(
      { sectionErrorBadges: true, fields: required },
      fields.replaceAll(/ data-war-section="\w+"/g, ''),
    );
    const seen: object[] = [];
    form.addEventListener('war-form-errors-change', (event) =>
      seen.push(
        (event as CustomEvent<{ errorsBySection: object }>).detail
          .errorsBySection,
      ),
    );
    await form.validate();
    await updateSettled();
    await form.setFieldError('card', 'Declined');
    await updateSettled();
    expect(Object.keys(seen.at(-1)!)).toContain('Address');
    expect(Object.keys(seen.at(-1)!).join()).not.toContain('error');
  });
  it('does not wait for a paused animation, nor for ever', async () => {
    const form = await mount();
    const sections = document.querySelectorAll('details');
    const stuck = (playState: string) => () => [
      { playState, finished: new Promise(() => undefined) },
    ];
    sections[0]!.getAnimations = stuck('paused') as never;
    await form.setFocus('zip');
    expect(document.activeElement?.getAttribute('name')).toBe('zip');
    sections[1]!.getAnimations = stuck('running') as never;
    const start = Date.now();
    await form.setFocus('city');
    expect(document.activeElement?.getAttribute('name')).toBe('city');
    expect(Date.now() - start).toBeGreaterThanOrEqual(900);
  });
  it('passes over a hidden section that nothing can open', async () => {
    const both = {
      card: { rules: { required: true } },
      city: { rules: { required: true } },
    };
    const panel = `<div data-war-section="later" hidden><label>Card <input name="card"></label></div>
<label>City <input name="city"></label><button type="submit">Send</button>`;
    for (const revealSection of [undefined, () => undefined]) {
      const form = await createMounted(
        { fields: both, ...(revealSection && { revealSection }) },
        panel,
      );
      await form.submit();
      await updateSettled();
      expect(document.activeElement?.getAttribute('name')).toBe('city');
    }
  });
});
