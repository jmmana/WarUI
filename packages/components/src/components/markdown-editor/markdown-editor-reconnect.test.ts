// An editor moved in the page keeps working.
import { afterEach, expect, it, vi } from 'vitest';
import './full.js';
import { mdMake, mdRecord, mdTextarea, mdType } from './md-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
});

it('keeps mode, value, events and form value after a move', async () => {
  // happy-dom has no form association, so watch what the editor hands over.
  const setFormValue = vi.fn();
  // eslint-disable-next-line @typescript-eslint/unbound-method -- restored below.
  const original = HTMLElement.prototype.attachInternals;
  HTMLElement.prototype.attachInternals = () =>
    ({ setFormValue, setValidity: vi.fn() }) as unknown as ElementInternals;
  const form = document.body.appendChild(document.createElement('form'));
  const el = await mdMake({ name: 'body', defaultValue: 'one' });
  HTMLElement.prototype.attachInternals = original;
  form.append(el);
  await el.updateComplete;
  const ready = mdRecord(el, 'war-ready');
  const modes = mdRecord(el, 'war-modechange');
  const box = form.appendChild(document.createElement('div'));
  box.append(el);
  await el.updateComplete;

  el.mode = 'preview';
  await el.updateComplete;
  expect(el.getMode()).toBe('preview');
  el.mode = 'source';
  await el.updateComplete;
  expect(el.setMode('split')).toBe(true);
  await el.updateComplete;
  expect(modes.length).toBeGreaterThan(0);

  await mdType(el, 'typed');
  expect(el.getValue()).toBe('typed');
  expect(setFormValue).toHaveBeenLastCalledWith('typed');
  el.value = 'two';
  await el.updateComplete;
  expect(mdTextarea(el).value).toBe('two');
  expect(setFormValue).toHaveBeenLastCalledWith('two');
  expect(ready).toHaveLength(0);
});

it('does not restart the history when the default value changes later', async () => {
  const el = await mdMake({ defaultValue: 'one' });
  document.body.appendChild(document.createElement('div')).append(el);
  el.defaultValue = 'other';
  await el.updateComplete;
  expect(el.getValue()).toBe('one');
});
