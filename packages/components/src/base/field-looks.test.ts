/** Guards of the visual fixes of the form fields; the CSS ones are checked as text. */
import { afterEach, describe, expect, test, vi } from 'vitest';
import '../components/checkbox/war-checkbox.js';
import '../components/checkbox-group/war-checkbox-group.js';
import '../components/combo-box/war-combo-box.js';
import '../components/date-time-picker/war-date-time-picker.js';
import '../components/file-uploader/war-file-uploader.js';
import '../components/form/war-form.js';
import '../components/numeric-text-box/war-numeric-text-box.js';
import '../components/password-input/war-password-input.js';
import '../components/radio-group/war-radio-group.js';
import '../components/rating/war-rating.js';
import '../components/select/war-select.js';
import '../components/slider/war-slider.js';
import '../components/switch/war-switch.js';
import '../components/text-area/war-text-area.js';
import '../components/text-box/war-text-box.js';
import { styles as groupAppearance } from '../components/checkbox-group/features/appearance.js';

type Field = HTMLElement & Record<string, unknown> & { updateComplete: Promise<unknown> };

const cssOf = (styles: unknown): string =>
  Array.isArray(styles)
    ? styles.map(cssOf).join('\n')
    : String((styles as { cssText?: string } | undefined)?.cssText ?? '');

const css = (tag: string): string =>
  cssOf((customElements.get(tag) as unknown as { styles: unknown }).styles).replace(/\s+/g, ' ');

async function mount(tag: string, props: Record<string, unknown>): Promise<Field> {
  const element = Object.assign(document.createElement(tag), props) as unknown as Field;
  document.body.append(element);
  await element.updateComplete;
  return element;
}

const part = (element: Field, name: string) =>
  element.shadowRoot!.querySelector<HTMLElement>(`[part~="${name}"]`);

afterEach(() => {
  document.body.replaceChildren();
});

describe('form field looks', () => {
  test('the text box draws one focus ring and no error icon', async () => {
    expect(css('war-text-box')).toContain('input:focus-visible, textarea:focus-visible { outline: 0; }');
    const box = await mount('war-text-box', { errorText: 'Wrong' });
    expect(part(box, 'error')!.textContent.trim()).toBe('Wrong');
  });

  test('the checkbox target takes no layout room and the message lines up', () => {
    expect(css('war-checkbox')).toContain(
      'calc(.5em - var(--war-checkbox-hit-target) / 2)',
    );
    expect(css('war-checkbox')).toContain('outline-offset: -8px');
    expect(css('war-checkbox')).toContain("[part='error'] { margin-inline-start: -1.71em");
  });

  test('radios follow the text size and the message has room', () => {
    expect(css('war-radio-group')).toContain('margin: 0.25em 0 0; font: inherit;');
    expect(css('war-radio-group')).toContain('margin-block-start: var(--war-space-xs); }');
  });

  test.each([
    'war-date-time-picker',
    'war-numeric-text-box',
    'war-password-input',
    'war-select',
    'war-slider',
    'war-switch',
    'war-text-area',
  ])('%s marks a required label', (tag) => {
    expect(css(tag)).toContain(":host([required]) [part='label']::after");
  });

  test('groups and the file uploader mark a required field', () => {
    expect(css('war-checkbox-group')).toContain(":host([required]) [part='legend']::after");
    expect(css('war-radio-group')).toContain(':host([required]) .legend::after');
    expect(css('war-file-uploader')).toContain(":host([required]) [id$='-label']::after");
  });

  test('empty adornment slots, stars and switch messages keep their place', () => {
    expect(css('war-numeric-text-box')).toContain("slot[name='end'] { display: contents; }");
    expect(css('war-rating')).toContain('var(--war-rating-size); inline-size: var(--war-rating-size);');
    expect(css('war-switch')).toContain("[part='error'] { display: block;");
  });

  test('an inherited theme does not paint a box behind the checkbox group', () => {
    const text = cssOf(groupAppearance);
    expect(text).toContain(":host([theme='dark']) [part='fieldset']");
    expect(text).not.toContain("data-war-theme-active='dark']) [part='fieldset']");
  });

  test('the checkbox group shows one message, after its options', async () => {
    const group = await mount('war-checkbox-group', {
      required: true,
      options: [{ value: 'a', label: 'A' }],
      error: 'From the form',
    });
    expect(part(group, 'error')).toBeNull();
    const message = part(group, 'validation-error')!;
    expect(
      part(group, 'options')!.compareDocumentPosition(message) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  test('the slider does not repeat the message of a form', async () => {
    const slider = await mount('war-slider', { required: true });
    slider['error'] = 'A value is required.';
    await slider.updateComplete;
    expect(part(slider, 'validation-error')!.querySelectorAll('span')).toHaveLength(1);
  });

  test('the date picker shows the message a form gives it', async () => {
    const picker = await mount('war-date-time-picker', {});
    (picker as unknown as { setFormError(message: string): void }).setFormError('Pick a date');
    await picker.updateComplete;
    expect(part(picker, 'error')!.textContent).toBe('Pick a date');
  });

  test('the date picker asks to fill in this field', async () => {
    const picker = await mount('war-date-time-picker', {
      selection: 'range',
      required: true,
      invalid: true,
    });
    await vi.waitFor(() =>
      expect(part(picker, 'error')?.textContent).toBe('Please fill in this field.'),
    );
  });

  test('war-form writes to the combo box message, not to its list error', async () => {
    const form = document.body.appendChild(document.createElement('war-form')) as unknown as Field & {
      submit(): Promise<unknown>;
    };
    form.innerHTML = '<form><war-combo-box name="c" required></war-combo-box></form>';
    await form.updateComplete;
    const combo = form.querySelector('war-combo-box') as unknown as Field;
    await form.submit();
    expect(combo['errorMessage']).toBeTruthy();
    expect(combo['errorText']).not.toBe(combo['errorMessage']);
  });
});
