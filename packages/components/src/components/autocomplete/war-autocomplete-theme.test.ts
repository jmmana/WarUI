import './autocomplete-feature-all.js';
import { afterEach, describe, expect, it } from 'vitest';
import { WarAutocomplete } from './war-autocomplete.js';

async function create(
  setup: (el: WarAutocomplete) => void = () => undefined,
): Promise<WarAutocomplete> {
  const el = new WarAutocomplete();
  el.options = ['One', 'Two'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  el.show();
  await el.updateComplete;
  return el;
}
afterEach(() => document.body.replaceChildren());

describe('A17 theming hooks', () => {
  it('F07 density reflects', async () => {
    const el = await create((e) => {
      e.fieldDensity = 'compact';
    });
    expect(el.getAttribute('field-density')).toBe('compact');
  });
  it('F09 classNames land on parts and F11 getOptionClass per option', async () => {
    const el = await create((e) => {
      e.classNames = { input: 'my-input', option: 'my-opt' };
      e.getOptionClass = (o) => `item-${String(o)}`;
    });
    expect(
      el
        .shadowRoot!.querySelector('[part=input]')
        ?.classList.contains('my-input'),
    ).toBe(true);
    const first = el.shadowRoot!.querySelector('[role=option]')!;
    expect(first.classList.contains('my-opt')).toBe(true);
    expect(first.classList.contains('item-One')).toBe(true);
  });
  it('F12 state data attributes on host and options', async () => {
    const el = await create((e) => {
      e.value = 'One';
    });
    expect(el.hasAttribute('data-open')).toBe(true);
    expect(
      el.shadowRoot!.querySelector('[role=option][data-selected]'),
    ).not.toBeNull();
  });
  it('F16 setTokens/setTheme apply to this field and fire theme-change', async () => {
    const el = await create();
    const seen: unknown[] = [];
    el.addEventListener('war-theme-change', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    await el.setTokens({ 'war-ac-match-weight': '700' });
    await el.setTheme('dark');
    expect(el.style.getPropertyValue('--war-ac-match-weight')).toBe('700');
    expect((await el.getThemeTokens())['--war-ac-match-weight']).toBe('700');
    expect(el.getAttribute('data-war-theme')).toBe('dark');
    expect(seen.length).toBe(2);
  });
});
