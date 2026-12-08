import { afterEach, describe, expect, it } from 'vitest';
import { en, es } from '../../../../core/src/i18n/messages/checkbox.js';
import { WarCheckbox } from './war-checkbox.js';

const english = en as unknown as {
  checkboxLabel: string;
  checkboxRequired: string;
};
const spanish = es as unknown as {
  checkboxLabel: string;
  checkboxRequired: string;
};

async function mount(options: Partial<WarCheckbox> = {}) {
  const checkbox = new WarCheckbox();
  Object.assign(checkbox, options);
  document.body.append(checkbox);
  await checkbox.updateComplete;
  return checkbox;
}

afterEach(() => document.body.replaceChildren());

describe('WarCheckbox A09 RTL and internationalization', () => {
  it('CHEC-A09-F01 mirrors the control flow for RTL direction', async () => {
    const checkbox = await mount({ dir: 'rtl' });
    const control = checkbox.shadowRoot!.querySelector('button')!;
    expect(checkbox.getAttribute('dir')).toBe('rtl');
    expect(control.getAttribute('dir')).toBe('rtl');
  });

  it('CHEC-A09-F02 uses logical spacing and sizing properties', () => {
    const css = WarCheckbox.styles.cssText;
    expect(css).toContain('margin-inline-start');
    expect(css).toContain('max-inline-size');
    expect(css).toContain('min-inline-size');
  });

  it('CHEC-A09-F03 owns English and Spanish built-in strings', () => {
    expect(english.checkboxLabel).toBe('Checkbox');
    expect(spanish.checkboxLabel).toBe('Casilla de verificación');
    expect(spanish.checkboxRequired).toContain('obligatoria');
  });

  it('CHEC-A09-F04 isolates mixed-direction labels with bdi', async () => {
    const checkbox = await mount({ label: 'مرحبا updates' });
    const label = checkbox.shadowRoot!.querySelector('bdi[part="label-text"]')!;
    expect(label.getAttribute('dir')).toBe('auto');
    expect(WarCheckbox.styles.cssText).toContain('unicode-bidi: isolate');
  });

  it('CHEC-A09-F05 formats selected counts for the resolved locale', async () => {
    const checkbox = await mount({ lang: 'en' });
    expect(checkbox.getFormattedSelectionCount(1000)).toBe('1,000');
  });

  it('CHEC-A09-F06 pluralizes selected group announcements', async () => {
    const checkbox = await mount({ name: 'plural-group' });
    checkbox.activate();
    await checkbox.updateComplete;
    expect(checkbox.shadowRoot!.querySelector('[part="group-announcement"]')?.textContent).toBe('1 option selected');
    checkbox.activate();
    await checkbox.updateComplete;
    expect(checkbox.shadowRoot!.querySelector('[part="group-announcement"]')?.textContent).toBe('0 options selected');
  });

  it('CHEC-A09-F07 propagates the resolved language to the internal control', async () => {
    const checkbox = await mount({ lang: 'es' });
    expect(checkbox.shadowRoot!.querySelector('button')!.getAttribute('lang')).toBe('es');
  });

  it('CHEC-A09-F08 supports mixed LTR and RTL controls on one page', async () => {
    const rtl = await mount({ dir: 'rtl' });
    const ltr = await mount({ dir: 'ltr' });
    expect(rtl.shadowRoot!.querySelector('button')!.getAttribute('dir')).toBe('rtl');
    expect(ltr.shadowRoot!.querySelector('button')!.getAttribute('dir')).toBe('ltr');
  });

  it('CHEC-A09-F09 preserves logical label placement when direction changes', async () => {
    const checkbox = await mount({ dir: 'rtl', labelPosition: 'start' });
    expect(checkbox.getAttribute('label-position')).toBe('start');
    expect(WarCheckbox.styles.cssText).toContain("[label-position='start']");
  });

  it('CHEC-A09-F10 ignores Enter used to confirm IME composition', async () => {
    const checkbox = await mount();
    const event = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, isComposing: true });
    checkbox.shadowRoot!.querySelector('button')!.dispatchEvent(event);
    expect(checkbox.checked).toBe(false);
  });

  it('CHEC-A09-F11 localizes built-in validation messages by lang', async () => {
    const checkbox = await mount({ lang: 'es', required: true });
    expect(checkbox.shadowRoot!.querySelector('button')!.getAttribute('lang')).toBe('es');
    expect(spanish.checkboxRequired).toBe('Esta casilla de verificación es obligatoria.');
  });

  it('CHEC-A09-F12 follows vertical writing with logical dimensions', () => {
    const css = WarCheckbox.styles.cssText;
    expect(css).toContain('inline-size');
    expect(css).toContain('block-size');
    expect(css).not.toContain('margin-left');
    expect(css).not.toContain('margin-right');
  });
});
