import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import './war-popover.js';
import type { WarPopover } from './war-popover.js';
import { popoverFormatters, sanitizeHtml } from './popover-format.js';
import { loadPopoverSurface } from './popover-surface-loader.js';

// The open-panel code downloads on first use; the timings below assume it is there.
beforeAll(() => loadPopoverSurface());
afterEach(() => {
  document.body.replaceChildren();
  localStorage.clear();
});

async function make(props: Partial<WarPopover> = {}) {
  const pop = document.createElement('war-popover') as WarPopover;
  Object.assign(
    pop,
    { transition: 'none', openDelay: 0, closeDelay: 0 },
    props,
  );
  const anchor = document.createElement('button');
  anchor.slot = 'trigger';
  anchor.textContent = 'Open';
  pop.append(anchor);
  document.body.append(pop);
  await pop.updateComplete;
  await Promise.resolve();
  const panel = pop.shadowRoot!.querySelector<HTMLElement>('[part="panel"]')!;
  const $ = (selector: string) =>
    pop.shadowRoot!.querySelector<HTMLElement>(selector)!;
  return { pop, anchor, panel, $ };
}
const key = (name: string) =>
  document.dispatchEvent(
    new KeyboardEvent('keydown', { key: name, cancelable: true }),
  );
const tick = () => new Promise((done) => setTimeout(done, 5));

describe('war-popover', () => {
  it('toggles on click and exposes the state on the anchor', async () => {
    const { pop, anchor, panel } = await make();
    anchor.click();
    await tick();
    expect(pop.open).toBe(true);
    expect(panel.hidden).toBe(false);
    expect(anchor.getAttribute('aria-expanded')).toBe('true');
    anchor.click();
    await tick();
    expect(pop.open).toBe(false);
    expect(panel.hidden).toBe(true);
  });

  it('closes on Escape and outside press unless turned off', async () => {
    const { pop } = await make();
    await pop.show();
    key('Escape');
    await tick();
    expect(pop.open).toBe(false);
    await pop.show();
    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    await tick();
    expect(pop.open).toBe(false);
    pop.closeOnEscape = false;
    await pop.show();
    key('Escape');
    await tick();
    expect(pop.open).toBe(true);
  });

  it('closes only the top popover on Escape', async () => {
    const first = await make();
    const second = await make();
    await first.pop.show();
    await second.pop.show();
    key('Escape');
    await tick();
    expect([first.pop.open, second.pop.open]).toEqual([true, false]);
  });

  it('can be refused by disabled, event, rule and guard', async () => {
    const reasons: string[] = [];
    const { pop } = await make({ disabled: true });
    pop.addEventListener('war-blocked', (e) =>
      reasons.push((e as CustomEvent<{ reason: string }>).detail.reason),
    );
    expect(await pop.show()).toBe(false);
    pop.disabled = false;
    pop.canOpen = () => Promise.resolve(false);
    expect(await pop.show()).toBe(false);
    pop.canOpen = undefined;
    await pop.show();
    pop.guard = () => false;
    expect(await pop.hide()).toBe(false);
    expect(reasons).toEqual(['disabled', 'rule']);
  });

  it('only requests changes in controlled mode', async () => {
    const { pop } = await make({ controlled: true });
    const seen: boolean[] = [];
    pop.addEventListener('war-open-change', (e) =>
      seen.push((e as CustomEvent<{ open: boolean }>).detail.open),
    );
    await pop.show();
    expect(pop.open).toBe(false);
    expect(seen).toEqual([true]);
  });

  it('opens by default and remembers dismissal', async () => {
    const first = await make({ openOnLoad: true, persistKey: 'tip' });
    await tick();
    expect(first.pop.open).toBe(true);
    await first.pop.hide('close-button');
    const second = await make({ openOnLoad: true, persistKey: 'tip' });
    await tick();
    expect(second.pop.open).toBe(false);
  });

  it('allows one open popover per group', async () => {
    const a = await make({ group: 'g' });
    const b = await make({ group: 'g' });
    await a.pop.show();
    await b.pop.show();
    await tick();
    expect(a.pop.open).toBe(false);
  });

  it('runs actions, confirm and list selection', async () => {
    const run = vi.fn();
    const { pop, $ } = await make({
      actions: [{ id: 'save', label: 'Save', run }],
    });
    await pop.show();
    $('[part="footer"] button').click();
    await tick();
    expect(run).toHaveBeenCalled();
    expect(pop.open).toBe(false);

    const list = await make({
      pattern: 'listbox',
      items: [{ id: 'a', label: 'Apple' }],
    });
    await list.pop.show();
    list.$('[part="item"]').click();
    expect(list.pop.value).toBe('a');

    const confirm = await make({ variant: 'confirm' });
    const spy = vi.fn();
    confirm.pop.addEventListener('war-confirm', spy);
    await confirm.pop.show();
    confirm.$('[data-confirm]').click();
    expect(spy).toHaveBeenCalled();
  });

  it('loads content lazily, reports errors and retries', async () => {
    let fail = true;
    const { pop, $ } = await make({
      loadContent: () =>
        fail ? Promise.reject(new Error('no')) : Promise.resolve('Done'),
    });
    await pop.show();
    await tick();
    expect(pop.getState().error).not.toBe('');
    fail = false;
    await pop.retry();
    await pop.updateComplete;
    expect($('[part="body"]').textContent).toContain('Done');
  });

  it('steps through a tour and closes automatically', async () => {
    const target = document.body.appendChild(document.createElement('i'));
    const { pop, $ } = await make({
      steps: [
        { anchor: target, content: 'One' },
        { anchor: target, content: 'Two' },
      ],
    });
    await pop.show();
    $('[data-next]').click();
    await pop.updateComplete;
    expect(pop.getState().step).toBe(1);

    const notice = await make({ autoClose: 5 });
    await notice.pop.show();
    await new Promise((done) => setTimeout(done, 30));
    expect(notice.pop.open).toBe(false);
  });

  it('describes itself, announces, records stats and registers by name', async () => {
    const { pop } = await make({
      heading: 'Title',
      content: 'Text',
      announce: 'polite',
      name: 'help',
    });
    expect(pop.describe()).toContain('Title. Text');
    const WarPopoverClass = pop.constructor as typeof WarPopover;
    expect(WarPopoverClass.openByName('help')).toBe(pop);
    await tick();
    expect(pop.getStats().opens).toBe(1);
    expect(pop.eventLog.some((e) => e.type === 'war-announce')).toBe(true);
    expect(pop.diagnostics().renders).toBeGreaterThan(0);
  });

  it('sanitises markup and formats by locale', () => {
    const box = document.createElement('div');
    box.append(
      sanitizeHtml(
        '<b onclick="x()">ok</b><script>1</script><a href="javascript:x">a</a>',
        document,
      ),
    );
    expect(box.innerHTML).toBe('<b>ok</b><a>a</a>');
    const format = popoverFormatters('de-DE');
    expect(format.number(1234.5)).toBe('1.234,5');
    expect(format.plural(1, { one: '# Datei', other: '# Dateien' })).toBe(
      '1 Datei',
    );
  });
});
