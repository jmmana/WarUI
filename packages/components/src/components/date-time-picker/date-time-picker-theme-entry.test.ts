import { describe, expect, it } from 'vitest';
import './war-date-time-picker.js';
import { themeStyles } from './theme-styles.js';
import type { WarDateTimePicker } from './war-date-time-picker.js';

function create(props: Partial<WarDateTimePicker> = {}): WarDateTimePicker {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  Object.assign(el, {
    display: 'inline',
    defaultValue: '2024-03-15',
    ...props,
  });
  document.body.append(el);
  return el;
}

function hasTheme(el: WarDateTimePicker): boolean {
  const root = el.shadowRoot!;
  return (
    root.adoptedStyleSheets.includes(themeStyles.styleSheet!) ||
    [...root.querySelectorAll('style')].some(
      (style) => style.textContent === themeStyles.cssText,
    )
  );
}

/** Waits for the on-demand part and the update it asks for. */
async function settle(el: WarDateTimePicker): Promise<void> {
  await el.updateComplete;
  await new Promise((done) => setTimeout(done, 20));
  await el.updateComplete;
}

/** A light yellow, as the number: an accent has to be a hex value. */
const LIGHT_ACCENT = `#${(0xffd400).toString(16)}`;

describe('DATE-A18 theming from the component entry', () => {
  it('adds nothing to a picker without theme options', async () => {
    const el = create();
    await settle(el);
    expect(hasTheme(el)).toBe(false);
    el.remove();
  });

  it.each([
    { appearance: 'filled' },
    { size: 'lg' },
    { density: 'compact' },
    { colorScheme: 'dark' },
    { accent: LIGHT_ACCENT },
    { noAnimation: true },
  ] as Partial<WarDateTimePicker>[])(
    'has the theme at first draw: %o',
    async (props) => {
      const el = create(props);
      await el.updateComplete;
      expect(hasTheme(el)).toBe(true);
      el.remove();
    },
  );

  it('decorates the parts and follows an option set later', async () => {
    const el = create();
    await settle(el);
    el.classNames = { title: 'brand-title' };
    el.slotStyles = { title: 'font-style: italic' };
    await settle(el);
    const title = el.shadowRoot!.querySelector<HTMLElement>('[part~="title"]')!;
    expect(title.classList.contains('brand-title')).toBe(true);
    expect(title.style.fontStyle).toBe('italic');
    expect(hasTheme(el)).toBe(true);
    el.remove();
  });

  it('sets the text colour of an accent', async () => {
    const el = create({ accent: LIGHT_ACCENT });
    await settle(el);
    // A light accent takes the dark text colour of the theme.
    expect(el.style.getPropertyValue('--war-dtp-on-accent')).toBe(
      'var(--war-color-on-surface)',
    );
    el.remove();
  });

  it('keeps an unstyled picker without the theme', async () => {
    const el = create({ unstyled: true, appearance: 'filled' });
    await settle(el);
    expect(hasTheme(el)).toBe(false);
    el.remove();
  });
});
