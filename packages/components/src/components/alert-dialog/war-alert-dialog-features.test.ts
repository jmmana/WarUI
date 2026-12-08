import { afterEach, describe, expect, it, vi } from 'vitest';
import { alertDialogStyles } from './alert-dialog-styles.js';
import type { WarModal } from '../modal/war-modal.js';
import {
  createAlertDialogController,
  createAlertDialogDriver,
  createRouterGuard,
  defineWarAlertDialog,
  warAlertDialog,
} from './alert-dialog-service.js';
import {
  setWarAlertDialogDefaults,
  type WarAlertDialog,
  type WarAlertDialogResult,
} from './war-alert-dialog.js';

const flush = (ms = 0) =>
  new Promise<void>((resolve) => setTimeout(resolve, ms));

async function mount(props: Partial<WarAlertDialog> = {}, markup = '') {
  const dialog = document.createElement('war-alert-dialog');
  Object.assign(dialog, { heading: 'Delete?', open: true, ...props });
  dialog.innerHTML = markup;
  document.body.append(dialog);
  await dialog.updateComplete;
  await flush();
  const $ = <T extends HTMLElement = HTMLElement>(selector: string) =>
    dialog.shadowRoot!.querySelector<T>(selector)!;
  const modal = () => $<WarModal>('war-modal');
  const native = () => modal().shadowRoot!.querySelector('dialog')!;
  const press = async (selector: string) => {
    $(selector).click();
    await flush();
  };
  const type = async (value: string, selector = '.field') => {
    const field = $<HTMLInputElement>(selector);
    field.value = value;
    field.dispatchEvent(new Event('input'));
    await flush();
  };
  const tick = async (selector: string, on = true) => {
    const box = $<HTMLInputElement>(selector);
    box.checked = on;
    box.dispatchEvent(new Event('change'));
    await flush();
  };
  const key = async (selector: string, init: KeyboardEventInit) => {
    const event = new KeyboardEvent('keydown', {
      bubbles: true,
      composed: true,
      cancelable: true,
      ...init,
    });
    $(selector).dispatchEvent(event);
    await flush();
    return event;
  };
  return { dialog, $, modal, native, press, type, tick, key };
}

const events = (target: EventTarget, name: string) => {
  const seen = vi.fn<(detail: unknown) => void>();
  target.addEventListener(name, (event) =>
    seen((event as CustomEvent<unknown>).detail),
  );
  return seen;
};

const top = () => [...document.querySelectorAll('war-alert-dialog')];
const click = async (dialog: Element, part: string) => {
  dialog.shadowRoot!.querySelector<HTMLElement>(`[part=${part}]`)!.click();
  await flush(5);
};

describe('war-alert-dialog features', () => {
  afterEach(() => {
    document.body.replaceChildren();
    setWarAlertDialogDefaults();
    localStorage.clear();
  });

  it('ALERT-A01-F01, F06 opens from a trigger and runs lifecycle hooks', async () => {
    const button = document.body.appendChild(document.createElement('button'));
    button.id = 'go';
    const { dialog, press } = await mount({ open: false, trigger: '#go' });
    const opened = events(dialog, 'war-after-open');
    const closed = events(dialog, 'war-after-close');
    dialog.addEventListener('war-before-open', (e) => e.preventDefault(), {
      once: true,
    });
    button.click();
    expect(dialog.open).toBe(false);
    button.click();
    await flush(5);
    expect(dialog.open).toBe(true);
    expect(opened).toHaveBeenCalledOnce();
    await press('[part=cancel]');
    expect(closed).toHaveBeenCalledOnce();
  });

  it('ALERT-A01-F05, A09-F01 answers through promises', async () => {
    const yes = warAlertDialog.confirm({ heading: 'Go?' });
    await flush(5);
    await click(top()[0]!, 'confirm');
    expect(await yes).toBe(true);
    const text = warAlertDialog.prompt({ heading: 'Name' });
    await flush(5);
    const field = top()[0]!.shadowRoot!.querySelector('input')!;
    field.value = 'Ada';
    field.dispatchEvent(new Event('input'));
    await click(top()[0]!, 'confirm');
    expect(await text).toBe('Ada');
    const ok = warAlertDialog.alert({ heading: 'Saved' });
    await flush(5);
    expect(
      top()[0]!.shadowRoot!.querySelector<HTMLElement>('[part=cancel]')!.hidden,
    ).toBe(true);
    await click(top()[0]!, 'confirm');
    await ok;
    expect(top()).toHaveLength(0);
  });

  it('ALERT-A01-F07, F08, F09, F10 maps layer, lock, backdrop and motion', async () => {
    const { native, modal } = await mount({
      backdropVariant: 'blur',
      backdropOpacity: 0.8,
      motionPreset: 'slide-up',
    });
    expect(native().open).toBe(true);
    expect(document.documentElement.style.overflow).toBe('hidden');
    expect(native().dataset.backdrop).toBe('blur');
    expect(modal().backdropOpacity).toBe(0.8);
    expect(native().dataset.transition).toBe('slide');
  });

  it('ALERT-A01-F11, A09-F04, A08-F03 stacks and cleans up', async () => {
    const first = await mount();
    const second = await mount({ heading: 'Sure?' });
    expect(second.modal().dataset.depth).toBe('2');
    await second.press('[part=cancel]');
    expect(first.dialog.open).toBe(true);
    first.dialog.remove();
    expect(document.documentElement.style.overflow).toBe('');
  });

  it('ALERT-A01-F12, A09-F07 applies the fallback outcome on timeout', async () => {
    vi.useFakeTimers();
    try {
      const dialog = document.createElement('war-alert-dialog');
      Object.assign(dialog, { autoCloseMs: 500, autoCloseAction: 'confirm' });
      const confirmed = events(dialog, 'war-after-confirm');
      document.body.append(dialog);
      const result = dialog.show();
      await vi.advanceTimersByTimeAsync(1500);
      expect((await result).confirmed).toBe(true);
      expect(confirmed).toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it('ALERT-A02-F02, F04 shows icons and a close button', async () => {
    const { dialog, $, native, modal } = await mount({
      intent: 'success',
      showCloseButton: true,
    });
    expect($('.icon').textContent?.trim()).toBe('✓');
    const reason = events(dialog, 'war-open-change');
    expect(native().querySelector('[part=close]')).not.toBeNull();
    modal().shadowRoot!.querySelector<HTMLElement>('[part=close]')!.click();
    expect(reason).toHaveBeenCalledWith({
      open: false,
      reason: 'close-button',
    });
  });

  it('ALERT-A02-F05, F06, F10, F12 maps size, dividers and placement', async () => {
    const { dialog, modal, native } = await mount({
      size: 'lg',
      dividers: true,
      draggableHeader: true,
    });
    expect(native().dataset.size).toBe('lg');
    expect(native().hasAttribute('data-dividers')).toBe(true);
    expect(modal().movable).toBe(true);
    dialog.placement = 'bottom-sheet';
    await flush();
    expect(native().dataset.variant).toBe('sheet');
    expect(native().dataset.edge).toBe('bottom');
  });

  it('ALERT-A02-F07, F08, F09, F11 renders callout, items, media and details', async () => {
    const { $, modal } = await mount(
      {
        callout: 'Backups are removed',
        items: ['a.txt', 'b.txt'],
        errorCode: 'E42',
        details: 'trace',
      },
      '<img slot="hero" alt="Warning art">',
    );
    expect($('.callout').getAttribute('role')).toBe('note');
    expect($('.items summary').textContent?.trim()).toBe('2 items');
    expect($('.technical code').textContent).toBe('E42');
    expect(modal().querySelector('[slot=hero] slot')).not.toBeNull();
  });

  it('ALERT-A03-F03, F05, F06 offers a third action and footers', async () => {
    const run = vi.fn();
    const { dialog, press } = await mount({
      secondaryLabel: 'Archive',
      secondaryAction: run,
      buttonOrder: 'stacked',
    });
    expect(dialog.getAttribute('button-order')).toBe('stacked');
    const reason = events(dialog, 'war-open-change');
    await press('[part=secondary]');
    expect(run).toHaveBeenCalled();
    expect(reason).toHaveBeenCalledWith({ open: false, reason: 'secondary' });
    const custom = await mount(
      {},
      '<a slot="footer-start" href="#">Help</a><button slot="footer" data-war-alert-close>Mine</button>',
    );
    expect(custom.$('[part=confirm]')).toBeNull();
    custom.dialog.querySelector('button')!.click();
    expect(custom.dialog.open).toBe(false);
  });

  it('ALERT-A03-F07, F09, F10 blocks Confirm and closes declaratively', async () => {
    const delayed = await mount({ confirmDelay: 500 });
    await delayed.press('[part=confirm]');
    expect(delayed.dialog.open).toBe(true);
    await flush(550);
    await delayed.press('[part=confirm]');
    expect(delayed.dialog.open).toBe(false);
    const off = await mount(
      { confirmDisabled: true, cancelDisabled: true },
      '<button data-war-alert-close>Later</button>',
    );
    await off.press('[part=confirm]');
    await off.press('[part=cancel]');
    expect(off.dialog.open).toBe(true);
    off.dialog.querySelector('button')!.click();
    expect(off.dialog.open).toBe(false);
  });

  it('ALERT-A03-F08, A04-F11 handles Enter shortcuts and guards', async () => {
    const mod = await mount({ shortcut: 'mod-enter' });
    expect(mod.$('kbd').textContent).toContain('Ctrl');
    await mod.key('[part=cancel]', { key: 'Enter', ctrlKey: true });
    expect(mod.dialog.open).toBe(false);
    const guarded = await mount({ preventEnterConfirm: true });
    const event = await guarded.key('[part=confirm]', { key: 'Enter' });
    expect(event.defaultPrevented).toBe(true);
    expect(guarded.dialog.open).toBe(true);
  });

  it('ALERT-A03-F11, F12 reports progress and chains after confirming', async () => {
    let finish!: () => void;
    const after = vi.fn<(result: WarAlertDialogResult) => void>();
    const { dialog, $, press } = await mount({
      confirmAction: ({ progress }) => {
        progress(0.5, 'Step 1 of 2');
        return new Promise<void>((resolve) => (finish = resolve));
      },
      afterConfirmAction: after,
    });
    await press('[part=confirm]');
    expect($<HTMLProgressElement>('progress').value).toBe(0.5);
    expect($('.status').textContent?.trim()).toBe('Step 1 of 2');
    finish();
    await flush();
    expect(dialog.open).toBe(false);
    expect(after.mock.calls[0]![0].confirmed).toBe(true);
  });

  it('ALERT-A04-F01, F02, F03 requires the phrase and the checkbox', async () => {
    const { dialog, $, press, type, tick } = await mount({
      confirmText: 'my-repo',
      preventPaste: true,
      requireCheckbox: 'I understand',
    });
    const paste = new Event('paste', { cancelable: true });
    $('.field').dispatchEvent(paste);
    expect(paste.defaultPrevented).toBe(true);
    await type('my-repo');
    await press('[part=confirm]');
    expect(dialog.open).toBe(true);
    await tick('[data-guard=ack]');
    await press('[part=confirm]');
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A04-F04, F05 reads a prompt, digits only for a PIN', async () => {
    const { dialog, $, type } = await mount({
      promptLabel: 'PIN',
      promptType: 'pin',
    });
    expect($<HTMLInputElement>('.field').type).toBe('password');
    await type('12a4');
    expect(dialog.value).toBe('124');
  });

  it('ALERT-A04-F06 confirms only the selected entries', async () => {
    const { dialog, $, tick, press } = await mount({
      checklist: ['logs', 'files'],
    });
    const result = vi.fn<(result: WarAlertDialogResult) => void>();
    dialog.addEventListener('war-after-confirm', (event) =>
      result((event as CustomEvent<WarAlertDialogResult>).detail),
    );
    await tick('.checklist input');
    // The first box starts ticked; untick it.
    await tick('.checklist input', false);
    expect($('.checklist legend').textContent?.trim()).toBe('1 item');
    await press('[part=confirm]');
    expect(result.mock.calls[0]![0].selected).toEqual(['files']);
  });

  it('ALERT-A04-F07, A09-F09 remembers the choice', async () => {
    const { dialog, tick, press } = await mount({
      rememberLabel: 'Do not ask again',
      rememberKey: 'skip',
    });
    await tick('[data-guard=remember]');
    await press('[part=confirm]');
    const again = await dialog.show();
    expect(again.confirmed).toBe(true);
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A04-F08 needs the button to be held', async () => {
    const { dialog, $, press } = await mount({ holdMs: 30 });
    await press('[part=confirm]');
    expect(dialog.open).toBe(true);
    $('[part=confirm]').dispatchEvent(new Event('pointerdown'));
    $('[part=confirm]').dispatchEvent(new Event('pointerup'));
    await flush(550);
    expect(dialog.open).toBe(true);
    $('[part=confirm]').dispatchEvent(new Event('pointerdown'));
    await flush(550);
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A04-F09 offers undo during the grace period', async () => {
    const { dialog, $, press } = await mount({ undoMs: 30 });
    const undone = events(dialog, 'war-undo');
    const committed = events(dialog, 'war-commit');
    await press('[part=confirm]');
    await press('.undo button');
    await flush(550);
    expect(undone).toHaveBeenCalled();
    expect(committed).not.toHaveBeenCalled();
    expect($('.undo')).toBeNull();
  });

  it('ALERT-A04-F10, A07-F08 validates forms before confirming', async () => {
    const { dialog, press } = await mount(
      {},
      '<form><input required name="why"></form>',
    );
    await press('[part=confirm]');
    expect(dialog.open).toBe(true);
    dialog.querySelector('input')!.value = 'because';
    await press('[part=confirm]');
    expect(dialog.open).toBe(false);
    const form = document.body.appendChild(document.createElement('form'));
    form.id = 'outer';
    const submitted = vi.fn((event: Event) => event.preventDefault());
    form.addEventListener('submit', submitted);
    const linked = await mount({ form: 'outer' });
    await linked.press('[part=confirm]');
    expect(submitted).toHaveBeenCalled();
  });

  it('ALERT-A04-F12 counts a session down and extends it', async () => {
    const answer = warAlertDialog.sessionTimeout(30);
    await flush(5);
    const dialog = top()[0]!;
    expect(dialog.shadowRoot!.querySelector('.session')!.textContent).toContain(
      '30',
    );
    await click(dialog, 'confirm');
    expect(await answer).toBe(true);
  });

  it('ALERT-A05-F04, F05, F09, F12 isolates, roves, announces and bridges ids', async () => {
    const outside = document.body.appendChild(document.createElement('p'));
    outside.id = 'name';
    outside.textContent = 'Remove account';
    const { $, native, key } = await mount({
      labelledBy: 'name',
      initialFocus: 'cancel',
      confirmAction: () => Promise.reject(new Error('Offline')),
    });
    expect(native().getAttribute('aria-modal')).toBe('true');
    expect(native().textContent).toContain('Remove account');
    await key('[part=cancel]', { key: 'ArrowRight' });
    expect($('[part=confirm]').getRootNode()).toHaveProperty(
      'activeElement',
      $('[part=confirm]'),
    );
    $('[part=confirm]').click();
    await flush();
    expect($('[part=error]').getAttribute('role')).toBe('alert');
    expect($('[part=error]').textContent).toBe('Offline');
  });

  it('ALERT-A06-F04, F05, F06, F07, F12 localises and follows lang and dir', async () => {
    const { dialog, $, native } = await mount({
      items: ['a'],
      description: 'Delete {subject}?',
      subject: 'ملف.txt',
    });
    expect($('bdi').textContent).toBe('ملف.txt');
    dialog.setAttribute('lang', 'es');
    dialog.setAttribute('dir', 'rtl');
    await flush(5);
    expect($('[part=confirm]').textContent?.trim()).toBe('Confirmar');
    expect($('.items summary').textContent?.trim()).toBe('1 elemento');
    expect(native().getAttribute('dir')).toBe('rtl');
    expect(dialog.open).toBe(true);
  });

  it('ALERT-A06-F01, F03, F08, F09, F10, F11 exposes styling hooks', async () => {
    const { dialog, modal } = await mount({
      surface: 'glass',
      density: 'compact',
      headerStyle: 'tint',
    });
    await dialog.updateComplete;
    expect(dialog.getAttribute('surface')).toBe('glass');
    expect(dialog.getAttribute('density')).toBe('compact');
    expect(dialog.getAttribute('header-style')).toBe('tint');
    expect(modal().getAttribute('exportparts')).toContain('dialog');
    expect(dialog.shadowRoot!.adoptedStyleSheets.length).toBeGreaterThan(0);
  });

  it('ALERT-A07-F01, F11, F12 supports methods, scoped tags and defaults', async () => {
    setWarAlertDialogDefaults({ buttonOrder: 'start' });
    defineWarAlertDialog('shop-alert-dialog');
    const scoped = document.createElement(
      'shop-alert-dialog',
    ) as WarAlertDialog;
    document.body.append(scoped);
    expect(scoped.buttonOrder).toBe('start');
    const result = scoped.show();
    await flush(5);
    scoped.close();
    expect((await result).reason).toBe('api');
  });

  it('ALERT-A07-F03 composes slots', async () => {
    const { modal, $ } = await mount(
      {},
      '<b slot="title">Title</b><i slot="description">Text</i><span slot="icon">!</span>',
    );
    expect(modal().querySelector('h2 slot[name=title]')).not.toBeNull();
    expect(
      $<HTMLSlotElement>('slot[name=description]').assignedElements(),
    ).toHaveLength(1);
    expect(
      $<HTMLSlotElement>('slot[name=icon]').assignedElements(),
    ).toHaveLength(1);
  });

  it('ALERT-A08-F01, F06, F07 stays empty while closed and is drivable', async () => {
    const { dialog } = await mount({
      open: false,
      unmountOnClose: true,
      testMode: true,
    });
    const driver = createAlertDialogDriver(dialog);
    expect(dialog.shadowRoot!.querySelector('war-modal')).toBeNull();
    expect(driver.state()).toBe('closed');
    await driver.open();
    expect(driver.state()).toBe('open');
    await driver.cancel();
    await driver.settled();
    expect(dialog.shadowRoot!.querySelector('war-modal')).toBeNull();
  });

  it('ALERT-A08-F02, F04 runs once and recovers from errors', async () => {
    let calls = 0;
    const { dialog, $, press } = await mount({
      errorMessage: 'Could not delete',
      confirmAction: async () => {
        await flush(10);
        if (++calls === 1) throw new Error('x');
      },
    });
    $('[part=confirm]').click();
    $('[part=confirm]').click();
    await flush(20);
    expect(calls).toBe(1);
    expect($('[part=error]').textContent).toBe('Could not delete');
    await press('[part=confirm]');
    await flush(20);
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A08-F09, F12 guards unload and cools down', async () => {
    const { dialog, press } = await mount({
      guardUnload: true,
      cooldownMs: 50,
    });
    const unload = () => {
      const event = new Event('beforeunload', { cancelable: true });
      window.dispatchEvent(event);
      return event.defaultPrevented;
    };
    expect(unload()).toBe(true);
    await press('[part=cancel]');
    expect(unload()).toBe(false);
    void dialog.show();
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A09-F02, F03, F06 queues, preempts and deduplicates', async () => {
    const one = warAlertDialog.confirm({ heading: 'One', dedupeKey: 'k' });
    const same = warAlertDialog.confirm({ heading: 'One', dedupeKey: 'k' });
    const two = warAlertDialog.confirm({ heading: 'Two' });
    await flush(5);
    expect(top().map((d) => d.heading)).toEqual(['One']);
    const urgent = warAlertDialog.confirm({
      heading: 'Now',
      priority: 'urgent',
    });
    await flush(10);
    expect(top().map((d) => d.heading)).toEqual(['Now']);
    await click(top()[0]!, 'confirm');
    expect(await urgent).toBe(true);
    expect(top()[0]!.heading).toBe('One');
    await click(top()[0]!, 'confirm');
    expect([await one, await same]).toEqual([true, true]);
    await click(top()[0]!, 'cancel');
    expect(await two).toBe(false);
  });

  it('ALERT-A09-F05, F11 guards navigation and renders templates', async () => {
    let dirty = false;
    const guard = createRouterGuard(() => dirty, {
      compose: (dialog) => dialog.append('Draft will be lost'),
    });
    expect(await guard()).toBe(true);
    dirty = true;
    const answer = guard();
    await flush(5);
    expect(top()[0]!.textContent).toContain('Draft will be lost');
    await click(top()[0]!, 'cancel');
    expect(await answer).toBe(false);
  });

  it('ALERT-A09-F08 walks through steps', async () => {
    const { dialog, press, $, modal } = await mount({
      steps: [{ heading: 'First' }, { heading: 'Second' }],
    });
    await press('[part=confirm]');
    expect(modal().heading).toBe('Second');
    await press('[part=back]');
    expect(modal().heading).toBe('First');
    await press('[part=confirm]');
    expect($('[part=confirm]').textContent).toContain('Confirm');
    await press('[part=confirm]');
    expect(dialog.open).toBe(false);
  });

  it('ALERT-A09-F10 closes the same key in other tabs', async () => {
    const first = await mount({ crossTabKey: 'logout' });
    const other = await mount({ crossTabKey: 'logout' });
    await other.press('[part=confirm]');
    await flush(30);
    expect(first.dialog.open).toBe(false);
  });

  it('ALERT-A09-F12 drives a headless controller', async () => {
    const controller = createAlertDialogController();
    const seen: boolean[] = [];
    controller.subscribe((state) => seen.push(state.open));
    controller.open();
    await controller.confirm();
    expect(controller.getState().outcome).toBe('confirm');
    expect(seen.at(0)).toBe(false);
    expect(seen.at(-1)).toBe(false);
  });

  it('ALERT-A05-F06, F07, F08, F10, F11, A06-F01 ships the style rules', () => {
    const css = alertDialogStyles.cssText;
    expect(css).toContain('button:focus-visible');
    expect(css).toContain('forced-colors: active');
    expect(css).toContain('prefers-reduced-motion: reduce');
    expect(css).toContain('--war-alert-dialog-target, 2.75rem');
    expect(css).toContain('flex-wrap: wrap');
    expect(css).toContain('--war-alert-dialog-accent');
  });
});
