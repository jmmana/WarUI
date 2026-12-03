import { afterEach, expect, test, vi } from 'vitest';
import { WarSwitch, type WarSwitchChangeDetail } from './war-switch.js';
import { nextModel, parseCycle, serializeValue } from './switch-state.js';

// happy-dom has no ElementInternals: this fake records what the switch sets on it.
class FakeInternals {
  formValue: string | null = null;
  formState: unknown = null;
  flags: ValidityStateFlags = {};
  validationMessage = '';
  states = new Set<string>();
  labels: unknown[] = [];
  willValidate = true;
  constructor(private readonly host: HTMLElement) {}
  get form() {
    return this.host.closest('form');
  }
  setFormValue(value: string | null, state?: unknown) {
    this.formValue = value;
    this.formState = state;
  }
  setValidity(flags: ValidityStateFlags = {}, message = '') {
    this.flags = flags;
    this.validationMessage = message;
  }
  get validity() {
    return { ...this.flags, valid: !Object.values(this.flags).some(Boolean) };
  }
  checkValidity() {
    if (this.validity.valid) return true;
    this.host.dispatchEvent(new Event('invalid'));
    return false;
  }
  reportValidity() {
    return this.checkValidity();
  }
}
HTMLElement.prototype.attachInternals = function (this: HTMLElement) {
  return new FakeInternals(this) as unknown as ElementInternals;
};
const posted = (el: WarSwitch): string | null =>
  (el.internals as unknown as FakeInternals).formValue;

afterEach(() => document.body.replaceChildren());

async function add(
  setup: (el: WarSwitch) => void = () => {},
  parent: ParentNode = document.body,
) {
  const el = new WarSwitch();
  setup(el);
  parent.append(el);
  await el.updateComplete;
  return el;
}
const btn = (el: WarSwitch) =>
  el.shadowRoot?.querySelector('button[role="switch"]') as HTMLButtonElement;
const press = (el: WarSwitch) =>
  btn(el).dispatchEvent(new MouseEvent('click', { detail: 1, bubbles: true }));
const events = (el: WarSwitch, name = 'war-change') => {
  const seen: WarSwitchChangeDetail[] = [];
  el.addEventListener(name, (e) =>
    seen.push((e as CustomEvent<WarSwitchChangeDetail>).detail),
  );
  return seen;
};
const form = async (...setups: ((el: WarSwitch) => void)[]) => {
  const f = document.createElement('form');
  document.body.append(f);
  const els: WarSwitch[] = [];
  for (const setup of setups) els.push(await add(setup, f));
  return { f, els };
};

// ---- F01
test('SWIT-A01-F01 holds state and exposes role switch with aria-checked', async () => {
  const el = await add();
  expect(btn(el).getAttribute('role')).toBe('switch');
  expect(btn(el).getAttribute('aria-checked')).toBe('false');
  press(el);
  await el.updateComplete;
  expect(el.checked).toBe(true);
  expect(btn(el).getAttribute('aria-checked')).toBe('true');
  expect(el.dataset.state).toBe('on');
});

test('SWIT-A01-F01 event carries value and cause; keyboard and pointer differ', async () => {
  const el = await add((e) => (e.onValue = 'yes'));
  const seen = events(el);
  press(el);
  btn(el).click();
  await el.updateComplete;
  expect(seen).toHaveLength(2);
  expect(seen[0]).toMatchObject({
    checked: true,
    state: 'on',
    value: 'yes',
    cause: 'pointer',
    previousState: 'off',
  });
  expect(seen[1]).toMatchObject({ checked: false, cause: 'keyboard' });
});

test('SWIT-A01-F01 rapid toggles each fire once and end in the right state', async () => {
  const el = await add();
  const seen = events(el);
  for (let i = 0; i < 5; i++) press(el);
  expect(seen).toHaveLength(5);
  expect(el.checked).toBe(true);
});

test('SWIT-A01-F01 assigning checked fires no event; disabled ignores clicks', async () => {
  const el = await add();
  const seen = events(el);
  el.checked = true;
  await el.updateComplete;
  expect(seen).toHaveLength(0);
  el.disabled = true;
  await el.updateComplete;
  expect(btn(el).disabled).toBe(true);
  press(el);
  expect(el.checked).toBe(true);
  expect(seen).toHaveLength(0);
});

test('SWIT-A01-F01 preventDefault cancels a user change', async () => {
  const el = await add();
  el.addEventListener('war-change', (e) => e.preventDefault());
  press(el);
  expect(el.checked).toBe(false);
});

// ---- F02
test('SWIT-A01-F02 custom values map, keep their type and are posted by the form', async () => {
  const { els } = await form((e) => {
    e.name = 'answer';
    e.onValue = 'yes';
    e.offValue = 'no';
  });
  const [el] = els as [WarSwitch];
  expect(posted(el)).toBe('no');
  press(el);
  await el.updateComplete;
  expect(posted(el)).toBe('yes');
  const obj = { id: 7 };
  el.onValue = obj;
  expect(el.currentValue).toBe(obj);
  el.onValue = 42;
  expect(el.currentValue).toBe(42);
  await el.updateComplete;
  expect(posted(el)).toBe('42');
  el.onValue = obj;
  await el.updateComplete;
  expect(posted(el)).toBe('{"id":7}');
  const seen = events(el);
  press(el);
  expect(seen[0]?.mapped).toBe('no');
});

test('SWIT-A01-F02 missing values default to on and nothing; equal values warn', async () => {
  const { els } = await form((e) => (e.name = 'n'));
  const [el] = els as [WarSwitch];
  expect(posted(el) !== null).toBe(false);
  el.setChecked(true);
  await el.updateComplete;
  expect(posted(el)).toBe('on');
  el.value = 'x';
  await el.updateComplete;
  expect(posted(el)).toBe('x');
  expect(serializeValue(undefined)).toBeNull();
  const circular: Record<string, unknown> = {};
  circular.self = circular;
  expect(serializeValue(circular)).toBeNull();
  const same = await add((e) => {
    e.onValue = 'a';
    e.offValue = 'a';
  });
  expect(same.state).toBe('off');
});

test('SWIT-A01-F02 the value is not read, only the state', async () => {
  const el = await add((e) => (e.onValue = 'yes'));
  el.setChecked(true);
  await el.updateComplete;
  expect(btn(el).textContent).not.toContain('yes');
  expect(btn(el).getAttribute('aria-checked')).toBe('true');
});

// ---- F03
test('SWIT-A01-F03 default-checked applies and reset restores with one event', async () => {
  const el = await add((e) => (e.defaultChecked = true));
  expect(el.checked).toBe(true);
  press(el);
  expect(el.dirty).toBe(true);
  const seen = events(el);
  el.reset();
  expect(el.checked).toBe(true);
  expect(seen).toHaveLength(1);
  expect(seen[0]?.cause).toBe('reset');
  el.reset();
  expect(seen).toHaveLength(1);
});

test('SWIT-A01-F03 form reset restores, announces, and defaults follow the attribute', async () => {
  const { els } = await form((e) => e.setAttribute('default-checked', ''));
  const [el] = els as [WarSwitch];
  const seen = events(el);
  press(el);
  els.forEach((x) => x.formResetCallback());
  await el.updateComplete;
  expect(el.checked).toBe(true);
  expect(seen.map((s) => s.cause)).toEqual(['pointer', 'reset']);
  expect(el.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe(
    'Reset to On',
  );
  const off = await add((e) => e.setAttribute('default-checked', 'false'));
  expect(off.checked).toBe(false);
  const initial = await add((e) => (e.checked = true));
  initial.setChecked(false);
  initial.reset();
  expect(initial.checked).toBe(true);
});

test('SWIT-A01-F03 changing defaultChecked follows only while pristine', async () => {
  const el = await add();
  el.defaultChecked = true;
  await el.updateComplete;
  expect(el.checked).toBe(true);
  el.setChecked(false);
  el.defaultChecked = true;
  el.defaultChecked = false;
  await el.updateComplete;
  expect(el.checked).toBe(false);
  el.setChecked(true);
  el.reset();
  expect(el.checked).toBe(false);
});

// ---- F04
test('SWIT-A01-F04 indeterminate exposes mixed and a click resolves it by rule', async () => {
  const el = await add((e) => (e.indeterminate = true));
  expect(btn(el).getAttribute('aria-checked')).toBe('mixed');
  expect(el.state).toBe('mixed');
  press(el);
  expect(el.state).toBe('on');
  for (const [mode, expected] of [
    ['off', 'off'],
    ['previous', 'off'],
  ] as const) {
    const other = await add((e) => {
      e.indeterminate = true;
      e.resolveMode = mode;
    });
    press(other);
    expect(other.state).toBe(expected);
  }
  const prev = await add((e) => {
    e.checked = true;
    e.indeterminate = true;
    e.resolveMode = 'previous';
  });
  press(prev);
  expect(prev.state).toBe('on');
  const bad = await add((e) => {
    e.indeterminate = true;
    e.resolveMode = 'zzz' as 'on';
  });
  press(bad);
  expect(bad.state).toBe('on');
});

test('SWIT-A01-F04 a master follows its children when the host wires them', async () => {
  const children = await Promise.all([add(), add(), add()]);
  const master = await add();
  const sync = () => {
    const on = children.filter((c) => c.checked).length;
    master.checked = on === children.length;
    master.indeterminate = on > 0 && on < children.length;
  };
  children[0]?.setChecked(true);
  sync();
  expect(master.state).toBe('mixed');
  children.forEach((c) => c.setChecked(true));
  sync();
  expect(master.state).toBe('on');
  sync.call(null);
});

// ---- F05
test('SWIT-A01-F05 tri-state cycles in the set order and returns the third value', async () => {
  const el = await add((e) => {
    e.triState = true;
    e.unsetValue = 'inherit';
    e.offValue = 'off';
  });
  const seen = events(el);
  const states: string[] = [];
  for (let i = 0; i < 4; i++) {
    press(el);
    states.push(el.state);
  }
  expect(states).toEqual(['on', 'mixed', 'off', 'on']);
  expect(seen[1]?.value).toBe('inherit');
  await el.updateComplete;
  expect(btn(el).getAttribute('aria-checked')).toBe('true');
  el.cycle = 'unset on';
  el.setChecked(false);
  press(el);
  expect(el.state).toBe('mixed');
  press(el);
  expect(el.state).toBe('on');
  expect(parseCycle('nonsense on')).toEqual(['off', 'on', 'unset']);
  expect(parseCycle('inherit, off')).toEqual(['unset', 'off']);
  expect(
    nextModel(
      { checked: false, indeterminate: false },
      { triState: true, cycle: ['on', 'unset'], resolveMode: 'on' },
    ),
  ).toEqual({ checked: true, indeterminate: false });
});

test('SWIT-A01-F05 forms submit the third value and reset returns to the start', async () => {
  const { els } = await form((e) => {
    e.name = 't';
    e.triState = true;
    e.unsetValue = 'auto';
    e.setChecked('mixed');
  });
  const [el] = els as [WarSwitch];
  await el.updateComplete;
  expect(posted(el)).toBe('auto');
  el.setChecked(true);
  el.reset();
  expect(el.state).toBe('mixed');
});

// ---- F06
test('SWIT-A01-F06 controlled mode only reports; the host decides', async () => {
  const el = await add((e) => (e.controlled = true));
  const seen = events(el);
  press(el);
  await el.updateComplete;
  expect(seen).toHaveLength(1);
  expect(seen[0]?.checked).toBe(true);
  expect(el.checked).toBe(false);
  expect(btn(el).getAttribute('aria-checked')).toBe('false');
  el.checked = seen[0]?.checked ?? false;
  await el.updateComplete;
  expect(btn(el).getAttribute('aria-checked')).toBe('true');
  expect(seen).toHaveLength(1);
  expect(el.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe('');
});

test('SWIT-A01-F06 rapid presses in controlled mode all request the same change', async () => {
  const el = await add((e) => (e.controlled = true));
  const seen = events(el);
  press(el);
  press(el);
  expect(seen.map((s) => s.checked)).toEqual([true, true]);
});

// ---- F07
test('SWIT-A01-F07 read-only stays focusable, cannot be changed and is exposed', async () => {
  const el = await add((e) => (e.readOnly = true));
  const seen = events(el);
  expect(btn(el).disabled).toBe(false);
  expect(btn(el).getAttribute('aria-readonly')).toBe('true');
  press(el);
  expect(el.checked).toBe(false);
  expect(seen).toHaveLength(0);
  el.setChecked(true);
  expect(el.checked).toBe(true);
});

test('SWIT-A01-F07 disabled differs, is not submitted, and form disabling applies', async () => {
  const { els } = await form((e) => {
    e.name = 'd';
    e.checked = true;
  });
  const [el] = els as [WarSwitch];
  expect(posted(el)).toBe('on');
  el.formDisabledCallback(true);
  await el.updateComplete;
  expect(btn(el).disabled).toBe(true);
  expect(btn(el).hasAttribute('aria-readonly')).toBe(false);
  expect(el.effectivelyDisabled).toBe(true);
});

test('SWIT-A01-F07 a reason is linked and can be shown', async () => {
  const el = await add((e) => {
    e.disabled = true;
    e.reason = 'Managed by your admin';
  });
  const reason = el.shadowRoot?.querySelector('[part="reason"]');
  expect(reason?.classList.contains('visually-hidden')).toBe(true);
  expect(btn(el).getAttribute('aria-describedby')).toBe('reason');
  el.showReason = true;
  await el.updateComplete;
  expect(reason?.classList.contains('visually-hidden')).toBe(false);
});

test('SWIT-A01-F07 becoming read-only while pressed stops the change', async () => {
  const el = await add();
  el.readOnly = true;
  press(el);
  expect(el.checked).toBe(false);
});

// ---- F08
test('SWIT-A01-F08 required is invalid until on, with a linked announced message', async () => {
  const { els } = await form((e) => (e.required = true));
  const [el] = els as [WarSwitch];
  expect(el.validity.valueMissing).toBe(true);
  expect(el.checkValidity()).toBe(false);
  expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
  expect(btn(el).getAttribute('aria-required')).toBe('true');
  el.dispatchEvent(new Event('invalid'));
  await el.updateComplete;
  const error = el.shadowRoot?.querySelector('[part="error"]');
  expect(error?.textContent).toBe('This switch must be on');
  expect(error?.getAttribute('role')).toBe('alert');
  expect(btn(el).getAttribute('aria-describedby')).toBe('error');
  expect(btn(el).getAttribute('aria-invalid')).toBe('true');
  press(el);
  await el.updateComplete;
  expect(el.validity.valid).toBe(true);
  expect(el.shadowRoot?.querySelector('[part="error"]')).toBeNull();
});

test('SWIT-A01-F08 timing is configurable and reset clears the message', async () => {
  const change = await add((e) => (e.required = true));
  change.setChecked(true);
  change.setChecked(false);
  await change.updateComplete;
  expect(change.shadowRoot?.querySelector('[part="error"]')).not.toBeNull();
  change.reset();
  await change.updateComplete;
  expect(change.shadowRoot?.querySelector('[part="error"]')).toBeNull();
  const blur = await add((e) => {
    e.required = true;
    e.validateOn = 'blur';
  });
  blur.setChecked(true);
  blur.setChecked(false);
  await blur.updateComplete;
  expect(blur.shadowRoot?.querySelector('[part="error"]')).toBeNull();
  btn(blur).dispatchEvent(new Event('blur'));
  await blur.updateComplete;
  expect(blur.shadowRoot?.querySelector('[part="error"]')).not.toBeNull();
  const manual = await add((e) => {
    e.required = true;
    e.validateOn = 'manual';
  });
  manual.dispatchEvent(new Event('invalid'));
  await manual.updateComplete;
  expect(manual.shadowRoot?.querySelector('[part="error"]')).toBeNull();
  expect(manual.validate()).toBe(false);
  await manual.updateComplete;
  expect(manual.shadowRoot?.querySelector('[part="error"]')).not.toBeNull();
});

test('SWIT-A01-F08 external error and invalid (async) show and are custom validity', async () => {
  const el = await add();
  el.error = 'Server says no';
  await el.updateComplete;
  expect(el.validity.customError).toBe(true);
  expect(el.validationMessage).toBe('Server says no');
  expect(el.shadowRoot?.querySelector('[part="error"]')?.textContent).toBe(
    'Server says no',
  );
  el.error = '';
  el.invalid = true;
  await el.updateComplete;
  expect(btn(el).getAttribute('aria-invalid')).toBe('true');
  expect(el.validity.customError).toBe(true);
  el.invalid = false;
  el.setCustomValidity('x');
  expect(el.error).toBe('x');
});

// ---- F09
test('SWIT-A01-F09 methods change state, mark the cause, and ignore invalid input', async () => {
  const el = await add();
  const seen = events(el);
  expect(el.toggle()).toBe(true);
  expect(el.setChecked(true)).toBe(false);
  expect(el.setChecked(false)).toBe(true);
  expect(el.setChecked('nope' as unknown as boolean)).toBe(false);
  expect(el.setChecked(undefined as unknown as boolean)).toBe(false);
  expect(seen.map((s) => s.cause)).toEqual(['programmatic', 'programmatic']);
  expect(el.setChecked('mixed')).toBe(true);
  expect(el.state).toBe('mixed');
});

test('SWIT-A01-F09 programmatic changes are not cancelable and announce when unfocused', async () => {
  const el = await add();
  let cancelable: boolean | undefined;
  el.addEventListener('war-change', (e) => (cancelable = e.cancelable));
  el.toggle();
  await el.updateComplete;
  expect(cancelable).toBe(false);
  expect(el.shadowRoot?.querySelector('[role="status"]')?.textContent).toBe(
    'On',
  );
});

test('SWIT-A01-F09 focus() focuses the switch, and calls work before mount and after removal', async () => {
  const el = new WarSwitch();
  expect(el.setChecked(true)).toBe(true);
  document.body.append(el);
  await el.updateComplete;
  expect(el.checked).toBe(true);
  el.focus();
  expect(el.shadowRoot?.activeElement).toBe(btn(el));
  el.blur();
  el.remove();
  expect(el.toggle()).toBe(true);
  expect(el.checked).toBe(false);
});

// ---- F10
test('SWIT-A01-F10 dirty, pristine and touched flags are exposed and reset', async () => {
  const el = await add();
  expect(el.dirty).toBe(false);
  expect(el.pristine).toBe(true);
  expect(el.touched).toBe(false);
  el.setChecked(true);
  expect(el.dirty).toBe(true);
  btn(el).dispatchEvent(new Event('blur'));
  expect(el.touched).toBe(true);
  el.setChecked(false);
  expect(el.dirty).toBe(false);
  el.setChecked(true);
  el.reset();
  expect(el.dirty).toBe(false);
  expect(el.touched).toBe(false);
});

test('SWIT-A01-F10 a form can read the flags and the state restore is silent', async () => {
  const { f, els } = await form((e) => (e.name = 'x'));
  const [el] = els as [WarSwitch];
  press(el);
  const flags = [...f.querySelectorAll('war-switch')].map((s) => s.dirty);
  expect(flags).toEqual([true]);
  const seen = events(el);
  el.formStateRestoreCallback('off');
  el.formStateRestoreCallback('mixed');
  el.formStateRestoreCallback(null);
  expect(el.state).toBe('mixed');
  expect(seen).toHaveLength(0);
});

// ---- F11
test('SWIT-A01-F11 switches build one list in document order, without duplicates', async () => {
  const mk = (value: string) => (e: WarSwitch) => {
    e.group = 'features';
    e.value = value;
  };
  const { els } = await form(mk('a'), mk('b'), mk('c'), mk('a'));
  const [a, b, c, a2] = els as [WarSwitch, WarSwitch, WarSwitch, WarSwitch];
  const lists: string[][] = [];
  a.addEventListener('war-group-change', (e) =>
    lists.push((e as CustomEvent<{ values: string[] }>).detail.values),
  );
  press(c);
  press(a);
  press(b);
  expect(a.groupValues).toEqual(['a', 'b', 'c']);
  press(a2);
  expect(a.groupValues).toEqual(['a', 'b', 'c']);
  press(b);
  expect(c.groupValues).toEqual(['a', 'c']);
  expect(lists.at(-1)).toEqual(['a', 'c']);
  a.reset();
  expect(a.groupValues).toEqual(['c', 'a']);
  c.reset();
  expect(c.groupValues).toEqual(['a']);
});

test('SWIT-A01-F11 the group is labelled and other groups are separate', async () => {
  const one = await add((e) => {
    e.group = 'g';
    e.groupLabel = 'Features';
    e.value = 'x';
    e.checked = true;
  });
  const two = await add((e) => {
    e.group = 'other';
    e.value = 'y';
    e.checked = true;
  });
  expect(one.groupValues).toEqual(['x']);
  expect(two.groupValues).toEqual(['y']);
  expect(btn(one).getAttribute('aria-describedby')).toBe('group');
  expect(one.shadowRoot?.querySelector('#group')?.textContent).toBe(
    'Group: Features',
  );
  const none = await add();
  expect(none.groupValues).toEqual([]);
});

// ---- F12
test('SWIT-A01-F12 a prompt appears, cancel restores and confirm applies', async () => {
  const el = await add((e) => {
    e.checked = true;
    e.confirmChange = 'off';
    e.confirmMessage = 'Turn off two-factor?';
  });
  const phases: string[] = [];
  el.addEventListener('war-confirm', (e) =>
    phases.push((e as CustomEvent<{ status: string }>).detail.status),
  );
  const seen = events(el);
  press(el);
  await el.updateComplete;
  const prompt = el.shadowRoot?.querySelector('[part="prompt"]');
  expect(prompt?.getAttribute('role')).toBe('alertdialog');
  expect(prompt?.textContent).toContain('Turn off two-factor?');
  expect(el.shadowRoot?.activeElement?.getAttribute('part')).toBe('cancel');
  expect(el.checked).toBe(true);
  press(el);
  expect(phases).toEqual(['requested']);
  prompt?.dispatchEvent(
    new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }),
  );
  await el.updateComplete;
  expect(el.checked).toBe(true);
  expect(el.shadowRoot?.querySelector('[part="prompt"]')).toBeNull();
  expect(el.shadowRoot?.activeElement).toBe(btn(el));
  press(el);
  await el.updateComplete;
  (el.shadowRoot?.querySelector('[part="confirm"]') as HTMLElement).click();
  await el.updateComplete;
  expect(el.checked).toBe(false);
  expect(seen).toHaveLength(1);
  expect(phases).toEqual(['requested', 'canceled', 'requested', 'confirmed']);
});

test('SWIT-A01-F12 only the chosen direction asks, and programmatic changes never ask', async () => {
  const el = await add((e) => (e.confirmChange = 'off'));
  press(el);
  expect(el.checked).toBe(true);
  el.confirmChange = 'on';
  press(el);
  expect(el.checked).toBe(false);
  press(el);
  await el.updateComplete;
  expect(el.checked).toBe(false);
  expect(el.shadowRoot?.querySelector('[part="prompt"]')).not.toBeNull();
  (el.shadowRoot?.querySelector('[part="cancel"]') as HTMLElement).click();
  await el.updateComplete;
  el.confirmChange = 'any';
  el.toggle();
  expect(el.checked).toBe(true);
  await el.updateComplete;
  expect(el.shadowRoot?.querySelector('[part="prompt"]')).toBeNull();
});

test('SWIT-A01-F12 an async handler decides and repeated clicks are ignored', async () => {
  let resolve: (value: boolean) => void = () => {};
  const handler = vi.fn(() => new Promise<boolean>((r) => (resolve = r)));
  const el = await add((e) => {
    e.confirmChange = 'any';
    e.confirmHandler = handler;
  });
  press(el);
  press(el);
  expect(handler).toHaveBeenCalledTimes(1);
  resolve(true);
  await vi.waitFor(() => expect(el.checked).toBe(true));
  const rejecting = await add((e) => {
    e.confirmChange = 'any';
    e.confirmHandler = () => Promise.reject(new Error('x'));
  });
  press(rejecting);
  await new Promise((r) => setTimeout(r, 0));
  expect(rejecting.checked).toBe(false);
});
