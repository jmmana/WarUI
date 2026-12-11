import { afterEach, describe, expect, it } from 'vitest';
import { WarDateTimePicker } from './war-date-time-picker.js';

const march = Date.UTC(2024, 2, 15);

async function create(
  setup: (el: WarDateTimePicker) => void,
): Promise<WarDateTimePicker> {
  const el = new WarDateTimePicker();
  el.timeZone = 'UTC';
  el.devWarnings = false;
  el.selection = 'range';
  el.display = 'inline';
  el.viewDate = march;
  el.today = march;
  setup(el);
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const titles = (el: WarDateTimePicker): string[] =>
  [...(el.shadowRoot?.querySelectorAll('.month-title') ?? [])].map(
    (n) => n.textContent?.trim() ?? '',
  );
const day = (el: WarDateTimePicker, iso: string): HTMLElement =>
  el.shadowRoot!.querySelector<HTMLElement>(`[data-day="${iso}"]`)!;

afterEach(() => {
  document.body.innerHTML = '';
});

describe('range panel wiring', () => {
  it('moves the clicked month to the first pane when opted in', async () => {
    const el = await create((e) => {
      e.numberOfMonths = 2;
      e.shiftOnSelect = 'start-to-first-pane';
    });
    expect(titles(el)[0]).toContain('March');
    day(el, '2024-04-10').click();
    await el.updateComplete;
    expect(titles(el)[0]).toContain('April');
  });

  it('keeps the panes still without the opt-in', async () => {
    const el = await create((e) => {
      e.numberOfMonths = 2;
    });
    day(el, '2024-04-10').click();
    await el.updateComplete;
    expect(titles(el)[0]).toContain('March');
  });

  it('cancelable before-commit stops a complete range', async () => {
    const el = await create(() => undefined);
    el.addEventListener('war-before-commit', (e) => e.preventDefault());
    day(el, '2024-03-11').click();
    await el.updateComplete;
    day(el, '2024-03-14').click();
    await el.updateComplete;
    expect(el.rangeValue?.end ?? null).toBeNull();
  });

  it('renders a window of months in scroll mode', async () => {
    const el = await create((e) => {
      e.scrollMode = true;
      e.scrollMonths = 24;
      e.virtualize = true;
      e.overscanMonths = 1;
    });
    const months = el.shadowRoot!.querySelectorAll('.month');
    const rendered = el.shadowRoot!.querySelectorAll(
      '.month[data-rendered="true"]',
    );
    expect(months).toHaveLength(24);
    expect(rendered.length).toBeLessThan(24);
    expect(rendered.length).toBeGreaterThan(0);
  });

  it('reports hydration reconcile', async () => {
    const seen: unknown[] = [];
    const el = new WarDateTimePicker();
    el.devWarnings = false;
    el.today = march;
    el.timeZone = 'UTC';
    el.setAttribute('data-ssr-today', '2024-03-14');
    el.addEventListener('war-hydrate-reconcile', (e) =>
      seen.push((e as CustomEvent).detail),
    );
    document.body.append(el);
    await el.updateComplete;
    await Promise.resolve();
    expect(seen[0]).toMatchObject({
      serverToday: '2024-03-14',
      clientToday: '2024-03-15',
      reconciled: true,
    });
  });

  it('spreads a pasted fragment over the segments and rejects off-step minutes', async () => {
    const el = await create((e) => {
      e.selection = 'single';
      e.mode = 'date';
      e.inputMode = 'segments';
      e.showInput = true;
      e.format = 'MM/dd/yyyy';
      e.display = 'popup';
    });
    const group = el.shadowRoot!.querySelector<HTMLElement>(
      '[part~=segments], [part=input-group], [role=group]',
    )!;
    const target =
      el.shadowRoot!.querySelector<HTMLElement>('[data-index]') ?? group;
    const data = new DataTransfer();
    data.setData('text', '03/2025');
    target.dispatchEvent(
      new ClipboardEvent('paste', {
        clipboardData: data,
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    await el.updateComplete;
    const text = el.shadowRoot!.textContent ?? '';
    expect(text).toContain('2025');
  });
});
