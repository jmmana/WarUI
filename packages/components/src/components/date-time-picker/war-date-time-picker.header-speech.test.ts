import { registerLocaleText, unregisterLocaleText } from './strings.js';
import { afterEach, describe, expect, test, vi } from 'vitest';
import type { WarDateTimePicker } from './war-date-time-picker.js';
import './war-date-time-picker.js';

async function mount(props: Partial<WarDateTimePicker>) {
  const el = document.createElement(
    'war-date-time-picker',
  ) as WarDateTimePicker;
  const said: string[] = [];
  Object.assign(el, {
    mode: 'date',
    lang: 'en-US',
    display: 'inline',
    viewDate: Date.UTC(2024, 4, 15, 12),
    onAnnounce: ({ message }: { message: string }) => {
      said.push(message);
    },
    ...props,
  });
  document.body.append(el);
  await el.updateComplete;
  // The announcer is lazy: let it arrive and note the first title.
  await el.sendAnnouncement('ready');
  el.requestUpdate();
  await el.updateComplete;
  said.length = 0;
  return { el, said };
}

const part = (el: WarDateTimePicker, name: string) =>
  el.shadowRoot!.querySelector<HTMLButtonElement>(`[part=${name}]`)!;

async function press(el: WarDateTimePicker, name: string) {
  part(el, name).click();
  await el.updateComplete;
}

afterEach(() => {
  vi.useRealTimers();
  document.body.replaceChildren();
});

describe('DATE-A16-F12 month and year announcements', () => {
  test('rapid changes are announced once, with the last month', async () => {
    const { el, said } = await mount({ announcementDebounceMs: 100 });
    expect(part(el, 'title').hasAttribute('aria-live')).toBe(false);
    await press(el, 'next');
    await press(el, 'next');
    await vi.waitFor(() => expect(said).toEqual(['July 2024']));
  });

  test('can be turned off and the heading still changes', async () => {
    const { el, said } = await mount({
      announcementDebounceMs: 0,
      announceViewChanges: false,
    });
    await press(el, 'next');
    await new Promise((done) => setTimeout(done, 20));
    expect(said).toEqual([]);
    expect(part(el, 'title').textContent.trim()).toBe('June 2024');
    expect(part(el, 'title').hasAttribute('aria-live')).toBe(false);
  });

  test('the dropdown header is announced too', async () => {
    const { el, said } = await mount({ monthDropdown: true });
    await press(el, 'next');
    await vi.waitFor(() => expect(said).toEqual(['June 2024']));
  });
});

describe('DATE-A16-F19 header buttons', () => {
  test('names lead to a month when asked', async () => {
    const { el } = await mount({ navTargetLabels: true });
    expect(part(el, 'previous').getAttribute('aria-label')).toBe(
      'Previous month, April 2024',
    );
    expect(part(el, 'next').getAttribute('aria-label')).toBe(
      'Next month, June 2024',
    );
    expect(part(el, 'title').getAttribute('aria-expanded')).toBe('false');
    await press(el, 'title');
    expect(part(el, 'title').getAttribute('aria-expanded')).toBe('true');
  });

  test('names read as a phrase in Spanish', async () => {
    const { el } = await mount({
      navTargetLabels: true,
      locale: 'es',
      localizedUi: true,
    });
    expect(part(el, 'previous').getAttribute('aria-label')).toBe(
      'Mes anterior, abril de 2024',
    );
    expect(part(el, 'next').getAttribute('aria-label')).toBe(
      'Mes siguiente, junio de 2024',
    );
  });

  const german = { previous: 'Vorheriger {unit}', next: 'Nächster {unit}' };

  test.each(['messages', 'registered pack'])(
    'an app that only words previous and next keeps its words (%s)',
    async (from) => {
      if (from === 'registered pack') registerLocaleText('de', german);
      const { el } = await mount({
        navTargetLabels: true,
        uiLocale: 'de',
        ...(from === 'messages' ? { messages: german } : {}),
      });
      expect(part(el, 'previous').getAttribute('aria-label')).toMatch(
        /^Vorheriger month, April 2024$/,
      );
      expect(part(el, 'next').getAttribute('aria-label')).toMatch(/^Nächster/);
      unregisterLocaleText('de');
    },
  );

  test('a focusable button at the limit stays in the tab order and says why', async () => {
    const { el, said } = await mount({
      max: '2024-05-31',
      disabledFocusPolicy: 'focusable',
    });
    const next = part(el, 'next');
    expect(next.getAttribute('aria-disabled')).toBe('true');
    expect(next.hasAttribute('tabindex')).toBe(false);
    await press(el, 'next');
    await vi.waitFor(() => expect(said).toEqual(['Latest available month']));
  });
});
