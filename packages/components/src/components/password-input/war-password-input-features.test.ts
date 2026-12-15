import { afterEach, expect, it, vi } from 'vitest';
import { passwordInputHarness } from './harness.js';
import { WarPasswordInput } from './war-password-input.js';
// Spanish is an explicit import: the password-input texts in `es`.
import './locales/es.js';

async function mount(properties: Partial<WarPasswordInput> = {}) {
  const field = new WarPasswordInput();
  Object.assign(field, properties);
  document.body.append(field);
  await field.updateComplete;
  const harness = passwordInputHarness(field);
  const q = <T extends Element = HTMLInputElement>(selector: string) =>
    field.shadowRoot!.querySelector<T>(selector);
  const text = (part: string) => q(`[part=${part}]`)?.textContent?.trim() ?? '';
  return { field, harness, q, text };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.useRealTimers();
});

const strong = 'T7#kq!Vz9m@Lp2xR';

it('measures strength with meter, estimate and a pluggable estimator', async () => {
  const { field, harness, q, text } = await mount({
    strengthMeter: true,
    showEstimate: true,
  });
  const changed = vi.fn<(detail: { score: number }) => void>();
  field.addEventListener('war-strength-change', (event) =>
    changed((event as CustomEvent<{ score: number }>).detail),
  );
  await harness.type(strong);
  expect(q('[role=meter]')!.getAttribute('aria-valuenow')).toBe('4');
  expect(text('estimate')).toContain('years');
  expect(field.getAttribute('data-strength')).toBe('4');
  expect(changed).toHaveBeenCalledWith({ score: 4, previous: 0 });
  field.estimator = () => ({ score: 1, bits: 5 });
  await field.updateComplete;
  expect(field.score).toBe(1);
  field.estimator = () => {
    throw new Error('boom');
  };
  expect(field.score).toBe(4);
});

it('applies rules, presets, personal data and ordering', async () => {
  const { field, harness, q } = await mount({
    policy: 'strict',
    showRules: true,
    personalData: ['anna@mail.com'],
  });
  await harness.type('annaaaa1234');
  expect(harness.state().unmet).toEqual([
    'length',
    'upper',
    'symbol',
    'repeated',
    'sequence',
    'personal',
  ]);
  expect(field.checkValidity()).toBe(false);
  field.ruleOrder = 'alphabetical';
  await field.updateComplete;
  const rows = [...field.shadowRoot!.querySelectorAll('li')].map((li) =>
    li.textContent.trim(),
  );
  expect(rows.length).toBeGreaterThan(5);
  await harness.type(strong);
  expect(harness.state().unmet).toEqual([]);
  expect(q('li:not([data-met])')).toBeNull();
});

it('runs an asynchronous breach check and survives its failure', async () => {
  const { field, harness } = await mount({
    breachCheck: (value) => Promise.resolve(value === 'leaked-value'),
  });
  await harness.type('leaked-value');
  await vi.waitFor(() => expect(harness.state().check).toBe('found'));
  expect(field.checkValidity()).toBe(false);
  field.breachCheck = () => Promise.reject(new Error('offline'));
  await vi.waitFor(() => expect(harness.state().check).toBe('failed'));
});

it('confirms the value and points at the first difference when revealed', async () => {
  const { field, harness, q, text } = await mount({ confirm: true });
  await harness.type('abcdef');
  const confirm = q<HTMLInputElement>('[data-testid=confirm]')!;
  confirm.value = 'abcXef';
  confirm.dispatchEvent(new InputEvent('input'));
  await field.updateComplete;
  expect(field.validationMessage).toBe('The passwords do not match');
  field.show();
  await field.updateComplete;
  expect(text('match')).toContain('character 4');
});

it('generates passwords and passphrases without publishing them', async () => {
  const { field, harness } = await mount({
    generator: 'passphrase',
    random: () => 0,
  });
  const details: unknown[] = [];
  for (const name of ['war-input', 'war-change', 'war-action'])
    field.addEventListener(name, (event) =>
      details.push((event as CustomEvent<unknown>).detail),
    );
  await harness.press('generate');
  expect(field.value).toBe('amber-amber-amber-amber-amber');
  expect(field.visible).toBe(true);
  expect(JSON.stringify(details)).not.toContain('amber');
});

it('handles paste, whitespace, virtual keys and extra entry controls', async () => {
  const { field, harness, q } = await mount({
    noPaste: true,
    whitespace: 'trim',
    virtualKeyboard: true,
    passkey: true,
    rememberMe: true,
    forgotHref: '#reset',
    lastUsed: '2026-03-04',
    help: 'Use a long phrase',
  });
  const paste = new Event('paste', { cancelable: true });
  q('input')!.dispatchEvent(paste);
  expect(paste.defaultPrevented).toBe(true);
  await harness.type(' abc ');
  q('input')!.dispatchEvent(new Event('change'));
  expect(field.value).toBe('abc');
  q('[data-key=shift]')!.click();
  await field.updateComplete;
  q('[data-key=d]')!.click();
  q('[data-key=backspace]')!.click();
  q('[data-key=e]')!.click();
  expect(field.value).toBe('abcE');
  q('[data-key=shift]')!.dispatchEvent(
    new KeyboardEvent('keydown', {
      key: 'ArrowRight',
      bubbles: true,
      composed: true,
    }),
  );
  expect(q('[data-key=a]')!.tabIndex).toBe(0);
  const passkey = vi.fn();
  field.addEventListener('war-passkey-request', passkey);
  await harness.press('passkey');
  await harness.press('remember');
  expect(passkey).toHaveBeenCalledOnce();
  expect(field.remember).toBe(true);
  expect(q('a')!.getAttribute('href')).toBe('#reset');
  expect(q('[part=last-used]')!.textContent).toContain('Mar 4, 2026');
  await harness.press('help');
  expect(q('[role=tooltip]')!.hidden).toBe(false);
});

it('locks on attempts and counts down a rate limit', async () => {
  vi.useFakeTimers();
  const { field, text } = await mount({ maxAttempts: 3, attempts: 2 });
  expect(text('lockout')).toBe('1 attempt left');
  field.attempts = 3;
  await field.updateComplete;
  expect(field.locked).toBe(true);
  field.attempts = 0;
  field.retryAfter = 2;
  await field.updateComplete;
  expect(text('lockout')).toBe('Try again in 2 seconds');
  await vi.advanceTimersByTimeAsync(2000);
  expect(field.locked).toBe(false);
});

it('supports validators, modes, two-step, caution and wipe on submit', async () => {
  const form = document.body.appendChild(document.createElement('form'));
  const field = new WarPasswordInput();
  Object.assign(field, {
    mode: 'sign-up',
    twoStep: true,
    caution: true,
    wipeOnSubmit: true,
    validators: [(value: string) => (value === 'nope' ? 'Not that' : '')],
  });
  form.append(field);
  const harness = passwordInputHarness(field);
  await harness.type('nope');
  expect(field.autocomplete).toBe('new-password');
  expect(field.validationMessage).toBe('Not that');
  const next = vi.fn();
  field.addEventListener('war-continue', next);
  await harness.press('continue');
  expect(next).not.toHaveBeenCalled();
  await harness.type('fine value');
  await harness.press('continue');
  expect(next).toHaveBeenCalledOnce();
  field.show();
  await field.updateComplete;
  expect(field.shadowRoot!.querySelector('[part=caution]')).not.toBeNull();
  form.dispatchEvent(new Event('submit'));
  await Promise.resolve();
  expect(field.value).toBe('');
});

it('translates, switches locale and keeps digits and direction', async () => {
  const { field, harness, q, text } = await mount({
    strengthMeter: true,
    showRules: true,
    minLength: 8,
    numberingSystem: 'arab',
    textDirection: 'rtl',
  });
  await harness.type('abc');
  expect(text('rules')).toContain('٨');
  expect(q('input')!.getAttribute('dir')).toBe('rtl');
  field.numberingSystem = '';
  field.lang = 'es';
  await vi.waitFor(() => expect(text('strength-text')).toContain('Seguridad'));
  field.messages = { passwordStrength: 'Poder: {level}' };
  await field.updateComplete;
  expect(text('strength-text')).toContain('Poder:');
});

it('cleans up, ignores disabled fieldsets and reports no secret', async () => {
  const { field, harness, q } = await mount({ revealable: true });
  await harness.type(strong);
  expect(JSON.stringify(harness.state())).not.toContain(strong);
  field.show();
  field.formDisabledCallback(true);
  await field.updateComplete;
  expect(field.type).toBe('password');
  expect(q('input')!.disabled).toBe(true);
  field.formDisabledCallback(false);
  field.remove();
  expect(field.visible).toBe(false);
});
