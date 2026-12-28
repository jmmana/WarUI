/** The last sends, and what of them is never shown (FORM-A12-F27). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import { devtools } from './form-devtools.js';
import { createMounted } from './war-form-test-kit.js';

const MARKUP = `<form>
  <label>Name <input name="user.name" value="Ana" /></label>
  <label>Key <input name="key" type="password" value="hunter2" /></label>
  <button type="submit">Send</button></form>`;

const create = (props: Partial<WarForm>) =>
  createMounted({ afterSuccess: 'keep', ...props } as Partial<WarForm>, MARKUP);

afterEach(() => (document.body.innerHTML = ''));

describe('submission history', () => {
  it('keeps the newest sends and hides secrets', async () => {
    const element = await create({
      devtools: { limit: 2 },
      onSubmit: () => Promise.reject(new Error('offline')),
    });
    for (let count = 0; count < 3; count++) await element.submit();
    const history = element.getSubmissionHistory!();
    expect(history.map((entry) => entry.submissionId)).toEqual([2, 3]);
    expect(history[0]).toMatchObject({
      status: 'error',
      error: 'offline',
      attempts: 1,
    });
    expect(history[0]!.states.map((state) => state.status)).toEqual([
      'pending',
      'error',
    ]);
    expect(JSON.stringify(history)).not.toContain('hunter2');
  });

  it('hides a secret a transform renamed, in values and in the error', async () => {
    const element = await create({
      devtools: true,
      transformValues: (values: Record<string, unknown>) => ({
        body: { credentials: [values['key']] },
      }),
      onSubmit: () => Promise.reject(new Error('bad key hunter2!')),
    });
    await element.submit();
    const history = element.getSubmissionHistory!();
    expect(JSON.stringify(history)).not.toContain('hunter2');
    expect(history[0]!.error).toBe('bad key [redacted]!');
  });

  it('hides a secret inside a longer text and inside a list', async () => {
    const element = await create({
      devtools: true,
      onSubmit: vi.fn(),
      transformValues: (values: Record<string, unknown>) => ({
        auth: `Basic ${String(values['key'])}`,
        calls: [{ urls: [`https://x.test/?key=${String(values['key'])}`] }],
      }),
    });
    await element.submit();
    const [entry] = element.getSubmissionHistory!();
    expect(JSON.stringify(entry)).not.toContain('hunter2');
    expect(entry!.values).toEqual({
      auth: 'Basic [redacted]',
      calls: [{ urls: ['https://x.test/?key=[redacted]'] }],
    });
  });

  it('records nothing unless asked', async () => {
    const element = await create({ onSubmit: vi.fn() });
    await element.submit();
    expect(element.getSubmissionHistory!()).toEqual([]);
  });

  it('shows them in a list that opens', async () => {
    const element = await create({ devtools: true, onSubmit: vi.fn() });
    const box = document.body.appendChild(document.createElement('div'));
    const stop = devtools.renderHistory(element, box);
    await element.submit();
    await vi.waitFor(() => expect(box.querySelector('button')).not.toBeNull());
    box.querySelector('button')!.click();
    expect(box.querySelector('button')!.getAttribute('aria-expanded')).toBe(
      'true',
    );
    expect(box.querySelector('pre')!.textContent).toContain('[redacted]');
    stop();
    expect(box.children).toHaveLength(0);
  });
});

it('F27 takes a whole text that holds a short secret', async () => {
  const element = await createMounted(
    { devtools: true, onSubmit: vi.fn() },
    '<form><input name="who" value="banana"><input type="password" name="pin" value="a"><button type="submit">Send</button></form>',
  );
  await element.submit();
  const [entry] = element.getSubmissionHistory!();
  expect(JSON.stringify(entry)).not.toContain('b[redacted]');
  expect(JSON.stringify(entry)).toContain('"who":"[redacted]"');
});
