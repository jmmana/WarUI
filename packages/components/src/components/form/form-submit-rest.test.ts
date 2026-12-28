/** Native post, enhancement, code and keys, progress, history (F22 to F27). */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { WarForm } from './war-form.js';
import { devtools } from './form-devtools.js';
import { formatBracketName } from './form-submit-native.js';
import type { WarFormSubmitContext } from './form-types.js';
import { createMounted } from './war-form-test-kit.js';

const MARKUP = `<form action="/send" method="post">
  <label>Name <input name="user.name" value="Ana" required /></label>
  <label>Key <input name="key" type="password" value="hunter2" /></label>
  <button type="submit">Send</button></form>`;

const create = (props: Partial<WarForm>, markup = MARKUP) =>
  createMounted({ afterSuccess: 'keep', ...props } as Partial<WarForm>, markup);
const getForm = () => document.querySelector('form')!;
const getButton = () => document.querySelector('button')!;

/** Whether the page's form was left to post. */
function createPostWatch(): boolean[] {
  const posted: boolean[] = [];
  document.addEventListener(
    'submit',
    (event) => {
      posted.push(!event.defaultPrevented);
      event.preventDefault();
    },
    { once: true },
  );
  return posted;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.innerHTML = '';
});

describe('native submission', () => {
  it('lets the browser post with no handler, and with nativeSubmit', async () => {
    for (const props of [{}, { nativeSubmit: true, onSubmit: vi.fn() }]) {
      document.body.innerHTML = '';
      const element = await create(props);
      const posted = createPostWatch();
      await element.submit();
      expect(posted).toEqual([true]);
      if ('onSubmit' in props) expect(props.onSubmit).not.toHaveBeenCalled();
    }
  });

  it('posts bracket names when asked', async () => {
    await create({ nameSerialization: 'bracket' });
    // happy-dom raises no `formdata`; a browser does, as it builds the post.
    const formData = new FormData(getForm());
    const event = new Event('formdata', { bubbles: true });
    getForm().dispatchEvent(Object.assign(event, { formData }));
    const names = [...formData.keys()];
    expect(names).toEqual(['user[name]', 'key']);
    expect(formatBracketName('items[0].price')).toBe('items[0][price]');
  });

  it('keeps names as written by default', async () => {
    await create({});
    expect([...new FormData(getForm()).keys()]).toEqual(['user.name', 'key']);
  });

  it('says it is enhanced', async () => {
    const element = await create({});
    expect(element.isEnhanced).toBe(true);
    expect(element.hasAttribute('data-warform-enhanced')).toBe(true);
  });

  it('leaves the form to the browser with enhance false', async () => {
    const onSubmit = vi.fn();
    const element = await create({ enhance: false, onSubmit });
    const posted = createPostWatch();
    getButton().click();
    expect(posted).toEqual([true]);
    expect(onSubmit).not.toHaveBeenCalled();
    expect(element.isEnhanced).toBe(false);
    expect(element.hasAttribute('data-warform-enhanced')).toBe(false);
  });
});

describe('properties set after the form loaded', () => {
  it('follows enhance at once', async () => {
    const element = await create({});
    element.enhance = false;
    expect(element.hasAttribute('data-warform-enhanced')).toBe(false);
    expect(getForm().noValidate).toBe(false);
    element.enhance = true;
    expect(element.hasAttribute('data-warform-enhanced')).toBe(true);
    expect(getForm().noValidate).toBe(true);
  });

  it('follows submitShortcut at once', async () => {
    const element = await create({});
    element.submitShortcut = 'ctrl+s';
    expect(getButton().getAttribute('aria-keyshortcuts')).toBe('Control+S');
    element.submitShortcut = undefined;
    expect(getButton().hasAttribute('aria-keyshortcuts')).toBe(false);
  });
});

describe('with enhance false', () => {
  it.each(['submit', 'submitForResult'] as const)(
    '%s() answers as a native post does',
    async (how) => {
      const onSubmit = vi.fn();
      const element = await create({ enhance: false, onSubmit });
      const posted = createPostWatch();
      const answer = await element[how]();
      expect(posted).toEqual([true]);
      expect(answer).toEqual(
        how === 'submit'
          ? true
          : expect.objectContaining({ status: 'success' }),
      );
      expect(onSubmit).not.toHaveBeenCalled();
    },
  );

  it('answers false when the browser holds the post back', async () => {
    const element = await create({ enhance: false });
    getForm().querySelector('input')!.value = '';
    await expect(element.submit()).resolves.toBe(false);
  });
});

describe('submitForResult', () => {
  it('answers the result', async () => {
    const element = await create({ onSubmit: () => 'saved' });
    await expect(element.submitForResult()).resolves.toEqual({
      status: 'success',
      result: 'saved',
      error: undefined,
    });
  });

  it('answers the failure and never rejects', async () => {
    const error = new Error('offline');
    const element = await create({ onSubmit: () => Promise.reject(error) });
    const answer = await element.submitForResult();
    expect(answer.status).toBe('error');
    expect(answer.error).toBe(error);
  });

  it('answers idle when invalid, and aborted when called off', async () => {
    const element = await create({ onSubmit: () => new Promise(() => {}) });
    const sent = element.submitForResult();
    element.abortSubmit!();
    expect((await sent).status).toBe('aborted');
    getForm().querySelector('input')!.value = '';
    getForm()
      .querySelector('input')!
      .dispatchEvent(new Event('input', { bubbles: true }));
    expect((await element.submitForResult()).status).toBe('idle');
  });
});

describe('submitShortcut', () => {
  const press = (target: EventTarget) => {
    const event = new KeyboardEvent('keydown', {
      key: 's',
      ctrlKey: true,
      bubbles: true,
      composed: true,
      cancelable: true,
    });
    target.dispatchEvent(event);
    return event;
  };

  it('sends from inside the form and marks the button', async () => {
    const onSubmit = vi.fn();
    await create({ onSubmit, submitShortcut: 'ctrl+s' });
    expect(getButton().getAttribute('aria-keyshortcuts')).toBe('Control+S');
    expect(press(getForm().querySelector('input')!).defaultPrevented).toBe(
      true,
    );
    expect(onSubmit).toHaveBeenCalledOnce();
    press(document.body);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('hears the whole page when global', async () => {
    const onSubmit = vi.fn();
    await create({
      onSubmit,
      submitShortcut: 'ctrl+s',
      submitShortcutScope: 'global',
    });
    press(document.body);
    expect(onSubmit).toHaveBeenCalledOnce();
  });

  it('is off when unset', async () => {
    const onSubmit = vi.fn();
    await create({ onSubmit });
    expect(press(getForm().querySelector('input')!).defaultPrevented).toBe(
      false,
    );
    expect(getButton().hasAttribute('aria-keyshortcuts')).toBe(false);
    expect(onSubmit).not.toHaveBeenCalled();
  });
});

describe('submitProgress', () => {
  it('is clamped, never goes back and starts again', async () => {
    let report: (fraction: number) => void = () => {};
    let end = () => {};
    const onSubmitProgress = vi.fn();
    const element = await create({
      onSubmitProgress,
      onSubmit: (_values: unknown, context: WarFormSubmitContext) => {
        report = context.reportProgress!;
        return new Promise<void>((resolve) => (end = resolve));
      },
    });
    expect(element.submitProgress).toBeNull();
    vi.useFakeTimers();
    void element.submit();
    for (const [given, shown] of [
      [-1, 0],
      [0.6, 0.6],
      [0.2, 0.6],
      [9, 1],
    ]) {
      report(given!);
      await vi.advanceTimersByTimeAsync(200);
      expect(element.submitProgress).toBe(shown);
    }
    expect(element.formState.submitProgress).toBe(1);
    end();
    await vi.advanceTimersByTimeAsync(0);
    void element.submit();
    await vi.advanceTimersByTimeAsync(0);
    expect(element.submitProgress).toBeNull();
    expect(
      onSubmitProgress.mock.calls.map(([value]) => value as number),
    ).toEqual([0, 0.6, 1]);
  });
});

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
