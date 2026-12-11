import { afterEach, describe, expect, it } from 'vitest';
import { $, create, press, settle, type } from './select-test-kit.js';

afterEach(() => document.body.replaceChildren());

async function made(props: Record<string, unknown>) {
  const el = await create({
    options: ['Known'],
    creatable: true,
    multiple: true,
    ...props,
  });
  el.show();
  await settle(el);
  await type(el, 'Fresh');
  await press(el, 'Enter');
  return el;
}

describe('WarSelect created options', () => {
  it('SELE-A08-F13 badges options the user created', async () => {
    const el = await made({ createdBadge: 'New' });
    await type(el, 'Fr');
    const badge = el.shadowRoot!.querySelector('[part=badge][data-created]');
    expect(badge?.textContent).toBe('New');
  });
  it('SELE-A08-F13 does not badge catalogue options', async () => {
    const el = await made({ createdBadge: 'New' });
    await type(el, 'Kn');
    expect(el.shadowRoot!.querySelector('[data-created]')).toBeNull();
  });
  it('SELE-A08-F16 groups created options under a heading', async () => {
    const el = await made({ createdGroup: 'Your entries' });
    await type(el, '');
    const heading = el.shadowRoot!.querySelector('[role=group]');
    expect(el.shadowRoot!.textContent).toContain('Your entries');
    expect(heading).not.toBeNull();
  });
  it('SELE-A08-F14 edits the last token back into the input', async () => {
    const el = await made({ editLastOnBackspace: true });
    await press(el, 'Backspace');
    expect($<HTMLInputElement>(el, 'search').value).toBe('Fresh');
    expect(el.value).toEqual([]);
  });
});
