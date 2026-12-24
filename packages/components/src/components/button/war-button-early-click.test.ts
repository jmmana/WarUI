/** A click made before the code that acts on it has arrived. */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { loadFeature, type WarFeature } from '../../base/features.js';
// Already here, so a wait below is only for the features held back.
import './button-early-repeat.js';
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
  it('submits once after a click whose handler throws, and reports it', async () => {
    const report = vi.fn();
    vi.stubGlobal('reportError', report);
    const failure = new Error('page handler');
    const { sent, buttons, press } = await mount(
      '<form><war-button>Act</war-button><war-button type="submit" name="save">Save</war-button><war-button>Count</war-button></form>',
    );
    const [act, save, count] = buttons as [WarButton, WarButton, WarButton];
    const counted = vi.fn();
    count.onActivate = counted;
    act.onActivate = () => {
      throw failure;
    };
    const clicks = vi.fn();
    save.addEventListener('click', clicks);
    await settle();
    press(act);
    press(save);
    press(save);
    press(count);
    press(count);
    expect(sent).toEqual([]);
    gate.open();
    // The real module takes its time to arrive on a loaded machine.
    await vi.waitFor(() => expect(counted).toHaveBeenCalledTimes(2), 10_000);
    expect(report).toHaveBeenCalledWith(failure);
    expect(sent).toEqual(['save']);
    expect(clicks).toHaveBeenCalledTimes(1);
    // A plain button: once for each click.
    expect(counted).toHaveBeenCalledTimes(2);
    vi.unstubAllGlobals();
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

  it('lets the page hear a plain button at once, and activates it later, once a click', async () => {
    const onActivate = vi.fn();
    const clicks = vi.fn();
    const { buttons, press } = await mount(
      '<form></form><war-button>Act</war-button>',
    );
    const button = buttons[0]!;
    button.onActivate = onActivate;
    button.addEventListener('click', clicks);
    // Its update asks for the code; a person cannot click before that.
    await settle();
    const arrive = holdBack(button);
    press(button);
    press(button);
    expect(clicks).toHaveBeenCalledTimes(2);
    arrive();
    // The first run of this file's features can take longer than a settle.
    await vi.waitFor(() => expect(onActivate).toHaveBeenCalledTimes(2), 5000);
    expect(clicks).toHaveBeenCalledTimes(2);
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

  it('opens a new tab for a modified click on a link that is not one yet', async () => {
    const open = vi.fn();
    vi.stubGlobal('open', open);
    const { buttons } = await mount('<form></form><war-button>Go</war-button>');
    const button = buttons[0]!;
    const arrive = holdBack(button);
    button.href = '#tab';
    button.shadowRoot!.querySelector('[part=base]')!.dispatchEvent(
      new MouseEvent('click', {
        bubbles: true,
        composed: true,
        metaKey: true,
      }),
    );
    expect(open).toHaveBeenCalledWith('#tab', '_blank', 'noopener');
    arrive();
    await settle();
    expect(open).toHaveBeenCalledTimes(1);
    vi.unstubAllGlobals();
  });

  it.each([{ metaKey: true }, {}])(
    'leaves a link that is already there to the browser (%o)',
    async (keys) => {
      const { buttons } = await mount(
        '<form></form><war-button href="#here">Go</war-button>',
      );
      const button = buttons[0]!;
      await button.updateComplete;
      await settle();
      const arrive = holdBack(button);
      const link = button.shadowRoot!.querySelector('a[part~=base]')!;
      const click = new MouseEvent('click', {
        bubbles: true,
        composed: true,
        cancelable: true,
        ...keys,
      });
      link.dispatchEvent(click);
      expect(click.defaultPrevented).toBe(false);
      arrive();
      await settle();
    },
  );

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
