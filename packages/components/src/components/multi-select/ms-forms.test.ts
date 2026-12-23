import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature } from '../../base/features.js';
import { WarMultiSelect } from './war-multi-select.js';

async function make(setup: (el: WarMultiSelect) => void): Promise<WarMultiSelect> {
  const el = new WarMultiSelect();
  el.options = ['Austria', 'Belgium', 'Brazil', 'Canada'];
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}

const text = (el: WarMultiSelect, part: string) =>
  el.shadowRoot!.querySelector(`[part="${part}"]`)?.textContent?.trim();

afterEach(() => {
  document.body.replaceChildren();
});

describe('selection limit behaviour', () => {
  it('block disables the other options and shows a hint', async () => {
    const el = await make((e) => {
      e.maxSelected = 1;
      e.maxBehavior = 'block';
      e.value = ['Austria'];
    });
    await loadFeature(el, 'errors');
    el.show();
    await el.updateComplete;
    const off = el.shadowRoot!.querySelectorAll('[role=option][aria-disabled=true]');
    expect(off).toHaveLength(3);
    expect(text(el, 'limit-hint')).toBe('1 of 1 selected');
  });

  it('flag accepts one more and reports it', async () => {
    const el = await make((e) => {
      e.maxSelected = 1;
      e.maxBehavior = 'flag';
      e.value = ['Austria'];
    });
    expect(el.select('Belgium')).toBe(true);
    expect(el.validationMessage).toBe('Select at most 1 options.');
  });
});

describe('built-in validity', () => {
  it('speaks Spanish for a Spanish locale', async () => {
    const el = await make((e) => {
      e.required = true;
      e.locale = 'es';
    });
    expect(el.validationMessage).toBe('Seleccione al menos una opción.');
  });

  it('keeps a custom message until it is cleared', async () => {
    const el = await make(() => {});
    el.setCustomValidity('Not today');
    expect(el.validationMessage).toBe('Not today');
    el.setCustomValidity('');
    expect(el.validationMessage).toBe('');
  });

  it('treats a throwing validator as invalid', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make((e) => {
      e.validators = [
        () => {
          throw new Error('boom');
        },
      ];
    });
    expect(el.errors.map((i) => i.key)).toEqual(['validator']);
    warn.mockRestore();
  });

  it('flags a value outside the options when orphans are not allowed', async () => {
    const el = await make((e) => {
      e.allowOrphans = false;
      e.value = ['Atlantis'];
    });
    expect(el.errors.map((i) => i.key)).toEqual(['orphan']);
  });

  it('returns the option objects of the selection', async () => {
    const el = await make((e) => {
      e.value = ['Brazil', 'Atlantis'];
    });
    expect(el.getSelectedItems()).toEqual(['Brazil']);
  });
});

describe('async validators', () => {
  it('waits for the debounce, reports pending and announces both ends', async () => {
    vi.useFakeTimers();
    const check = vi.fn().mockResolvedValue({ key: 'quota', message: 'Full' });
    const seen: string[] = [];
    const el = await make((e) => {
      e.asyncDebounce = 50;
      e.asyncValidators = [check];
      for (const name of ['war-validationstart', 'war-validationend'])
        e.addEventListener(name, () => seen.push(name.slice(4)));
    });
    el.select('Austria');
    el.select('Belgium');
    await el.updateComplete;
    // Running: busy and announced as a status, but the field does not look wrong.
    expect(el.errors).toEqual([]);
    expect(el.getAttribute('aria-busy')).toBe('true');
    expect(el.hasAttribute('data-invalid')).toBe(false);
    expect(el.shadowRoot!.querySelector('[aria-invalid]')).toBeNull();
    expect(el.shadowRoot!.querySelector('[role=alert]')).toBeNull();
    expect(text(el, 'helper pending')).toBe('Checking…');
    await vi.advanceTimersByTimeAsync(60);
    expect(check).toHaveBeenCalledTimes(1);
    expect(el.errors.map((i) => i.key)).toEqual(['quota']);
    expect(seen).toEqual(['validationstart', 'validationend']);
    expect(el.hasAttribute('aria-busy')).toBe(false);
    vi.useRealTimers();
  });

  it('drops the check on removal and runs it again on return', async () => {
    vi.useFakeTimers();
    const check = vi.fn().mockResolvedValue(null);
    const el = await make((e) => {
      e.asyncDebounce = 50;
      e.asyncValidators = [check];
    });
    el.select('Austria');
    await el.updateComplete;
    el.remove();
    await vi.advanceTimersByTimeAsync(100);
    expect(check).not.toHaveBeenCalled();
    expect(el.hasAttribute('data-pending')).toBe(false);
    document.body.append(el);
    await vi.advanceTimersByTimeAsync(100);
    expect(check).toHaveBeenCalledTimes(1);
    expect(el.hasAttribute('data-pending')).toBe(false);
    vi.useRealTimers();
  });

  it('words a failed check like the other errors', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const el = await make((e) => {
      e.locale = 'es';
      e.validators = [
        () => {
          throw new Error('boom');
        },
      ];
    });
    expect(el.validationMessage).toBe('No se pudo comprobar la selección.');
    el.errorMessages = { validator: 'Try later' };
    expect(el.validationMessage).toBe('Try later');
    warn.mockRestore();
  });

  it('treats a rejected check as invalid', async () => {
    const el = await make((e) => {
      e.asyncValidators = [vi.fn().mockRejectedValue(new Error('down'))];
    });
    el.select('Austria');
    await vi.waitFor(() => expect(el.errors.map((i) => i.key)).toEqual(['failed']));
  });
});

describe('server errors, restore and reset', () => {
  it('keeps server errors in manual mode', async () => {
    const el = await make((e) => {
      e.serverErrorClearOn = 'manual';
      e.value = ['Austria'];
    });
    el.setErrors({ Austria: 'Gone' });
    el.select('Belgium');
    await el.updateComplete;
    expect(el.validationMessage).toBe('Gone');
  });

  it('marks the chip a server error names', async () => {
    const el = await make((e) => {
      e.value = ['Austria', 'Belgium'];
    });
    el.setErrors({ Belgium: 'Gone' });
    await loadFeature(el, 'errors');
    el.requestUpdate();
    await el.updateComplete;
    const marked = el.shadowRoot!.querySelectorAll('[part~="chip"][aria-invalid]');
    expect(marked).toHaveLength(1);
    expect(marked[0]!.getAttribute('aria-description')).toBe('Gone');
  });

  it('restores a delimited state and can ignore restoration', async () => {
    const el = await make((e) => {
      e.serializeMode = 'delimited';
    });
    el.formStateRestoreCallback('Austria,Belgium');
    expect(el.value).toEqual(['Austria', 'Belgium']);
    el.restoreState = false;
    el.formStateRestoreCallback('Canada');
    expect(el.value).toEqual(['Austria', 'Belgium']);
  });

  it('resets to defaultValue', async () => {
    const el = await make((e) => {
      e.defaultValue = ['Canada'];
      e.value = ['Austria'];
    });
    el.formResetCallback();
    expect(el.value).toEqual(['Canada']);
  });

  it('is enabled again after its fieldset is', async () => {
    const el = await make(() => {});
    el.formDisabledCallback(true);
    await el.updateComplete;
    expect(el.hasAttribute('data-disabled')).toBe(true);
    el.formDisabledCallback(false);
    await el.updateComplete;
    expect(el.hasAttribute('data-disabled')).toBe(false);
    expect(el.disabled).toBe(false);
  });
});
