import type { WarPasswordInput } from '@warlockcode/warui';
import { afterEach, expect, it, vi } from 'vitest';
import type { Example } from './examples.js';
// The examples import the library on demand. Load it here, while the file is
// collected, so that no single test pays for it within its own time limit.
import '@warlockcode/warui';

const modules = import.meta.glob<{ default: Example }>(
  '../examples/password-input/*.ts',
  { eager: true },
);

interface Probe {
  field: WarPasswordInput;
  target: HTMLElement;
  /** Text of a part of the shadow tree. */
  part(name: string): string;
  q(selector: string): HTMLElement | null;
  /** Clicks a demo button by label, or a control by test id. */
  click(label: string): Promise<void>;
  type(value: string): Promise<void>;
  log(): string;
}

type Check = (probe: Probe) => void | Promise<void>;

const strong = 'T7#kq!Vz9m@Lp2xR';
const has =
  (selector: string, text?: string | RegExp): Check =>
  ({ q }) => {
    expect(q(selector)).not.toBeNull();
    if (text) expect(q(selector)!.textContent).toMatch(text);
  };
const score = (expected: string): Check => {
  return ({ q }) =>
    expect(q('[role=meter]')!.getAttribute('aria-valuenow')).toBe(expected);
};
const unmet =
  (...rules: string[]): Check =>
  ({ field }) =>
    expect(field.diagnostics().unmet).toEqual(rules);
const styled =
  (name: string): Check =>
  ({ field }) =>
    expect(field.style.getPropertyValue(name)).not.toBe('');
const logs =
  (button: string, text: string | RegExp): Check =>
  async ({ click, log }) => {
    await click(button);
    await vi.waitFor(() => expect(log()).toMatch(text));
  };

const checks: Record<string, Check> = {
  'A02-F01': score('2'),
  'A02-F02': score('2'),
  'A02-F03': unmet('length', 'upper', 'number'),
  'A02-F05': unmet('upper', 'number', 'symbol'),
  'A02-F06': async ({ field, type }) => {
    expect(field.diagnostics().unmet).toContain('common');
    await type('leaked-sample');
    await vi.waitFor(() => expect(field.diagnostics().check).toBe('found'));
  },
  'A02-F07': unmet('repeated', 'sequence'),
  'A02-F08': unmet('personal'),
  'A02-F09': has('[part=estimate]', /bits/),
  'A02-F10': async ({ field, type }) => {
    await type('meadow-lantern');
    expect(field.diagnostics().valid).toBe(false);
  },
  'A02-F11': has('.meter[data-style=segments]'),
  'A02-F12': unmet('upper', 'symbol'),
  'A03-F01': async ({ field, click, log }) => {
    await click('generate');
    expect(field.value).toHaveLength(16);
    expect(log()).not.toContain(field.value);
  },
  'A03-F02': async ({ field, click }) => {
    await click('generate');
    expect(field.value.split('-')).toHaveLength(4);
  },
  'A03-F04': ({ q }) => {
    const paste = new Event('paste', { cancelable: true });
    q('input')!.dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
  },
  'A03-F05': ({ field, q }) => {
    q('input')!.dispatchEvent(new Event('change'));
    expect(field.value).toBe('spaced value');
  },
  'A03-F06': async ({ click, log }) => {
    await click('passkey');
    expect(log()).toContain('Passkey requested');
  },
  'A03-F07': async ({ field, q }) => {
    q('[data-key=a]')!.click();
    await field.updateComplete;
    expect(field.value).toBe('a');
  },
  'A03-F08': async ({ click, log, part }) => {
    expect(part('last-used')).toContain('2026');
    await click('remember');
    expect(log()).toContain('Remember: true');
  },
  'A03-F09': has('a[href="#recover"]'),
  'A03-F10': async ({ field, q }) => {
    expect(q('[part=rules]')).toBeNull();
    q('input')!.dispatchEvent(new FocusEvent('focus'));
    await field.updateComplete;
    expect(q('[part=rules]')).not.toBeNull();
  },
  'A03-F11': async ({ field, click }) => {
    for (let attempt = 0; attempt < 3; attempt++)
      await click('Fail an attempt');
    expect(field.locked).toBe(true);
  },
  'A03-F12': async ({ field, q, part }) => {
    const confirm = q('[data-testid=confirm]') as HTMLInputElement;
    confirm.value = 'orchid-vallex';
    confirm.dispatchEvent(new InputEvent('input'));
    field.show();
    await field.updateComplete;
    expect(part('match')).toContain('13');
  },
  'A04-F02': logs('Validate', 'site name'),
  'A04-F05': ({ log }) => expect(log()).toContain('new-password'),
  'A04-F06': async ({ field, click, log }) => {
    await click('Submit');
    expect(log()).toContain('present: false');
    expect(field.value).toBe('');
  },
  'A04-F07': async ({ field, part }) => {
    field.show();
    await field.updateComplete;
    expect(part('caution')).toContain('visible');
  },
  'A04-F08': async ({ click, part }) => {
    expect(part('lockout')).toContain('30 seconds');
    await click('Wait 5 seconds');
    expect(part('lockout')).toContain('5 seconds');
  },
  'A04-F09': async ({ type, click, log }) => {
    await type('sample-value');
    await click('continue');
    expect(log()).toContain('Step one complete');
  },
  'A04-F10': async ({ type, log }) => {
    await type(strong);
    expect(log()).toContain('war-strength-change');
    expect(log()).not.toContain(strong);
  },
  'A04-F11': async ({ field, click }) => {
    await click('Generate');
    expect(field.visible).toBe(true);
    await click('Clear');
    expect(field.value).toBe('');
  },
  'A04-F12': async ({ click, log }) => {
    await click('generate');
    expect(log()).toContain('{"action":"generate"}');
  },
  'A05-F04': async ({ click, log }) => {
    await click('generate');
    await click('Read announcement');
    expect(log()).toContain('generated');
  },
  'A05-F05': ({ q }) =>
    expect(q('[role=meter]')!.getAttribute('aria-valuetext')).toContain(
      'Strength',
    ),
  'A05-F06': has('ul[aria-label] li', /Met|Missing/),
  'A05-F07': async ({ field, q }) => {
    const reveal = q('[data-testid=reveal]')!;
    reveal.dispatchEvent(new KeyboardEvent('keydown', { key: ' ' }));
    expect(field.visible).toBe(true);
    reveal.dispatchEvent(new KeyboardEvent('keyup', { key: ' ' }));
    expect(field.visible).toBe(false);
    await field.updateComplete;
  },
  'A05-F08': async ({ click, q }) => {
    await click('help');
    expect(q('[role=tooltip]')!.hidden).toBe(false);
  },
  'A05-F09': ({ field }) =>
    expect(
      String((field.constructor as typeof WarPasswordInput).styles),
    ).toContain('forced-colors'),
  'A05-F10': async ({ field, click }) => {
    await click('Strong sample');
    expect(field.score).toBe(4);
    expect(
      String((field.constructor as typeof WarPasswordInput).styles),
    ).toContain('prefers-reduced-motion');
  },
  'A05-F11': ({ field }) =>
    expect(field.getAttribute('density')).toBe('spacious'),
  'A05-F12': logs('Improve', 'rose from 0 to 4'),
  'A06-F01': styled('--war-color-border'),
  'A06-F03': ({ target }) =>
    expect(target.dataset.warTheme).toBe('high-contrast'),
  'A06-F04': ({ field }) =>
    expect(field.getAttribute('density')).toBe('compact'),
  'A06-F06': logs('Read state attributes', 'data-invalid'),
  'A06-F07': styled('--war-password-radius'),
  'A06-F08': styled('--war-password-strength-weak'),
  'A06-F09': styled('--war-password-font'),
  'A06-F10': ({ field }) => {
    for (const slot of ['prefix', 'suffix', 'help', 'toggle'])
      expect(
        field
          .shadowRoot!.querySelector<HTMLSlotElement>(`slot[name=${slot}]`)!
          .assignedNodes().length,
      ).toBe(1);
  },
  'A06-F11': ({ target }) =>
    expect(target.querySelectorAll('war-password-input')).toHaveLength(2),
  'A06-F12': async ({ field, click, log }) => {
    await click('Export tokens');
    expect(log()).toContain('--war-password-radius');
    expect(field.shadowRoot!.querySelector('[style]')).toBeNull();
  },
  'A07-F01': ({ field }) => expect(field.getAttribute('dir')).toBe('rtl'),
  'A07-F02': has('[data-testid=reveal]', 'Afficher'),
  'A07-F03': has('[part=estimate]'),
  'A07-F04': async ({ part }) => {
    await vi.waitFor(() => expect(part('last-used')).toContain('mar'));
    expect(part('lockout')).toMatch(/\d:\d\d/);
  },
  'A07-F05': ({ q }) => {
    expect(q('input')!.getAttribute('dir')).toBe('auto');
    expect(q('li bdi')).not.toBeNull();
  },
  'A07-F06': ({ part }) => expect(part('lockout')).toContain('٣'),
  'A07-F07': async ({ click, part }) => {
    expect(part('lockout')).toBe('2 attempts left');
    await click('Use one attempt');
    expect(part('lockout')).toBe('1 attempt left');
  },
  'A07-F08': async ({ click, part }) => {
    await click('Español');
    await vi.waitFor(() =>
      expect(part('strength-text')).toContain('Seguridad'),
    );
  },
  'A07-F09': async ({ part }) => {
    await vi.waitFor(() =>
      expect(part('estimate')).toMatch(/segundo|minuto|hora|día|año/),
    );
  },
  'A07-F10': async ({ field }) => {
    await vi.waitFor(() => {
      const rows = [...field.shadowRoot!.querySelectorAll('li bdi')].map(
        (row) => row.textContent.trim(),
      );
      expect(rows).toEqual([...rows].sort((a, b) => a.localeCompare(b, 'es')));
    });
  },
  'A07-F11': has('[part=label]', 'Þåšs'),
  'A07-F12': ({ field }) => expect(field.hasAttribute('vertical')).toBe(true),
  'A08-F01': async ({ q, type, log }) => {
    await type('sample');
    q('input')!.dispatchEvent(new Event('change'));
    expect(log()).toContain('filled true');
  },
  'A08-F06': async ({ type, click, log, field }) => {
    await type('sample');
    await click('Reset');
    // happy-dom does not call form callbacks; Chromium is checked separately.
    field.formResetCallback();
    expect(field.value).toBe('');
    await click('Submit');
    expect(log()).toContain('FormData');
  },
  'A08-F07': ({ target }) => {
    const upgraded = target.querySelector('war-password-input')!;
    expect(upgraded.shadowRoot!.textContent).toContain('From server markup');
  },
  'A08-F08': async ({ q, type, log }) => {
    await type('sample-value');
    q('input')!.dispatchEvent(new Event('change'));
    expect(log()).toContain('valid=true');
  },
  'A08-F09': async ({ field }) => {
    await vi.waitFor(() => expect(field.diagnostics().check).toBe('found'));
  },
  'A08-F10': async ({ field, click, target }) => {
    await click('Move to portal');
    expect(target.querySelector('aside')!.contains(field)).toBe(true);
    expect(field.value).toBe('demo-only-value');
  },
  'A08-F11': ({ log }) => expect(log()).toContain('Loaded: function'),
  'A08-F12': logs('Run harness', 'filled true'),
  'A09-F01': logs('Measure 50 updates', /50 updates in \d+ ms/),
  'A09-F02': unmet('common'),
  'A09-F03': logs('Update and compare nodes', 'Same meter node: true'),
  'A09-F04': logs('Remove field', 'visible=false'),
  'A09-F05': ({ target }) =>
    expect(target.querySelectorAll('war-password-input')).toHaveLength(50),
  'A09-F06': async ({ q, click }) => {
    expect(q('[part=keyboard]')).toBeNull();
    await click('Enable meter and keyboard');
    expect(q('[part=keyboard]')).not.toBeNull();
  },
  'A09-F07': async ({ field }) => {
    expect(field.score).toBe(2);
    await vi.waitFor(() => expect(field.diagnostics().check).toBe('failed'));
  },
  'A09-F08': async ({ click, part }) => {
    await click('Slow check');
    expect(part('checking')).toContain('Checking');
    await click('Show error');
    expect(part('error')).toContain('rejected');
  },
  'A09-F09': styled('--war-password-width'),
  'A09-F10': logs('List hooks', 'input reveal clear generate'),
  'A09-F11': async ({ field, click }) => {
    await click('generate');
    const first = field.value;
    await click('generate');
    expect(field.value).toBe(first);
    expect(field.locked).toBe(true);
  },
  'A09-F12': logs('Diagnostics', '"unmet":["symbol"]'),
};

// Framework demos share one behaviour: the live field reports a committed edit.
for (const id of ['A08-F03', 'A08-F04', 'A08-F05'])
  checks[id] = checks['A08-F01']!;

afterEach(() => document.body.replaceChildren());

it.each(Object.keys(checks))('PASS-%s demonstrates its feature', async (id) => {
  const example = modules[`../examples/password-input/PASS-${id}.ts`]!.default;
  const target = document.body.appendChild(document.createElement('div'));
  const values = Object.fromEntries(
    (example.controls ?? []).map((control) => [control.name, control.default]),
  );
  await example.render(target, values);
  const field = target.querySelector('war-password-input') as WarPasswordInput;
  const settle = async () => {
    await new Promise((resolve) => setTimeout(resolve, 0));
    await field.updateComplete;
  };
  await settle();
  const q = (selector: string) =>
    field.shadowRoot!.querySelector<HTMLElement>(selector);
  await checks[id]!({
    field,
    target,
    q,
    part: (name) => q(`[part=${name}]`)?.textContent.trim() ?? '',
    async click(label) {
      const button = [...target.querySelectorAll(':scope button')].find(
        (node) => node.textContent === label,
      );
      ((button as HTMLElement | undefined) ??
        q(`[data-testid="${label}"]`))!.click();
      await settle();
    },
    async type(value) {
      const input = q('input') as HTMLInputElement;
      input.value = value;
      input.dispatchEvent(new InputEvent('input'));
      await settle();
    },
    log: () => target.querySelector('output')?.textContent ?? '',
  });
});

it('covers every PasswordInput example added with a behaviour check', () => {
  expect(Object.keys(checks)).toHaveLength(85);
});
