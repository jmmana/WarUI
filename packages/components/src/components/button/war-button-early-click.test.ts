/** A click made before the code that acts on it has arrived. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature, type WarFeature } from '../../base/features.js';
import { WarButton } from './war-button.js';

const gate = vi.hoisted(() => {
  let open!: () => void;
  const opened = new Promise<void>((done) => (open = done));
  return { opened, open };
});

vi.mock('./features/click.js', async (importOriginal) => {
  await gate.opened;
  // The feature runtime also reads the exports this module does not have.
  return {
    ...(await importOriginal<object>()),
    styles: undefined,
    render: undefined,
  };
});

const settle = () => new Promise((done) => setTimeout(done, 50));

async function mount(markup: string) {
  document.body.innerHTML = markup;
  const form = document.querySelector('form')!;
  const sent: (string | null)[] = [];
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    sent.push(event.submitter?.getAttribute('name') ?? null);
  });
  const buttons = [...document.querySelectorAll<WarButton>('war-button')];
  await settle();
  const press = (button: WarButton) =>
    button.shadowRoot!.querySelector<HTMLElement>('[part=base]')!.click();
  return { form, sent, buttons, press };
}

/** Puts one more feature on its way, and returns what ends it. */
function holdBack(button: WarButton): () => void {
  let arrive!: () => void;
  const load = new Promise<object>((done) => (arrive = () => done({})));
  const name = `held${Math.random()}`;
  (WarButton.features as Record<string, WarFeature>)[name] = {
    props: [],
    load: () => load,
  };
  void loadFeature(button, name);
  return arrive;
}

afterEach(() => {
  document.body.innerHTML = '';
});

describe('before the click feature has arrived', () => {
  // First in the file: the only one with the real module still on its way.
  it('submits once, later, with the button as submitter', async () => {
    const { sent, buttons, press } = await mount(
      '<form><war-button type="submit" name="save">Save</war-button></form>',
    );
    const clicks = vi.fn();
    buttons[0]!.addEventListener('click', clicks);
    press(buttons[0]!);
    press(buttons[0]!);
    expect(sent).toEqual([]);
    gate.open();
    await settle();
    expect(sent).toEqual(['save']);
    expect(clicks).toHaveBeenCalledTimes(1);
  });
});

describe('while some of its code is on the way', () => {
  it('keeps the order of the clicks across buttons', async () => {
    const { sent, buttons, press } = await mount(`<form>
      <war-button type="submit" name="a">A</war-button>
      <war-button type="submit" name="b">B</war-button></form>`);
    const [a, b] = buttons as [WarButton, WarButton];
    const first = holdBack(a);
    const second = holdBack(b);
    press(a);
    press(b);
    second();
    await settle();
    expect(sent).toEqual([]);
    first();
    await settle();
    expect(sent).toEqual(['a', 'b']);
  });

  it.each([
    ['disabled', (button: WarButton) => (button.disabled = true)],
    ['loading', (button: WarButton) => (button.loading = true)],
    ['removed', (button: WarButton) => button.remove()],
  ])('does nothing for one %s meanwhile', async (_name, change) => {
    const { sent, buttons, press } = await mount(
      '<form><war-button type="submit">Save</war-button></form>',
    );
    const arrive = holdBack(buttons[0]!);
    press(buttons[0]!);
    change(buttons[0]!);
    arrive();
    await settle();
    expect(sent).toEqual([]);
  });

  it('resets, and calls onActivate and war-click once', async () => {
    const onActivate = vi.fn();
    const clicked = vi.fn();
    const { form, buttons, press } = await mount(`<form>
      <input name="n" value="x" /><war-button type="reset">Reset</war-button>
      <war-button>Act</war-button></form>`);
    const [reset, act] = buttons as [WarButton, WarButton];
    act.onActivate = onActivate;
    act.addEventListener('war-click', clicked);
    await act.updateComplete;
    form.querySelector('input')!.value = 'changed';
    const arrive = holdBack(reset);
    const other = holdBack(act);
    press(reset);
    press(act);
    arrive();
    other();
    await settle();
    expect(form.querySelector('input')!.value).toBe('x');
    expect(onActivate).toHaveBeenCalledTimes(1);
    expect(clicked).toHaveBeenCalledTimes(1);
  });

  it('lets the page hear a plain button at once, and activates it once later', async () => {
    const onActivate = vi.fn();
    const clicks = vi.fn();
    const { buttons, press } = await mount(
      '<form></form><war-button>Act</war-button>',
    );
    const button = buttons[0]!;
    button.onActivate = onActivate;
    button.addEventListener('click', clicks);
    const arrive = holdBack(button);
    press(button);
    expect(clicks).toHaveBeenCalledTimes(1);
    arrive();
    await settle();
    expect(clicks).toHaveBeenCalledTimes(1);
    expect(onActivate).toHaveBeenCalledTimes(1);
  });

  it('opens a menu button with the arrow key, once it can', async () => {
    const { buttons } = await mount(
      '<form></form><war-button controls="menu">Menu</war-button><ul id="menu"><li><button type="button">One</button></li></ul>',
    );
    const button = buttons[0]!;
    const clicks = vi.fn();
    button.addEventListener('click', clicks);
    const arrive = holdBack(button);
    const control = button.shadowRoot!.querySelector('[part=base]')!;
    const down = {
      key: 'ArrowDown',
      bubbles: true,
      composed: true,
      cancelable: true,
    };
    control.dispatchEvent(new KeyboardEvent('keydown', down));
    expect(clicks).not.toHaveBeenCalled();
    arrive();
    await settle();
    expect(clicks).toHaveBeenCalledTimes(1);
  });

  it('clicks the link it turned into', async () => {
    const { buttons, press } = await mount(
      '<form></form><war-button>Go</war-button>',
    );
    const button = buttons[0]!;
    const arrive = holdBack(button);
    button.href = '#there';
    press(button);
    arrive();
    await settle();
    await button.updateComplete;
    await settle();
    expect(window.location.hash).toBe('#there');
  });
});
