// The hold before hydration. Lit's hydration itself cannot run in this setup
// (Lit is already loaded by then); it is checked in a real browser.
import { afterEach, describe, expect, it } from 'vitest';
import { renderToString } from '../../test-support/ssr-test.js';
import { provideFeatures } from '../../base/features.js';
import { WarMonthYearPicker } from './war-month-year-picker.js';
import * as panel from './features/panel.js';

const feature = WarMonthYearPicker.features['panel'];
const real = feature.load;
const never = (): ReturnType<typeof real> => new Promise(() => {});

/** A picker subclass with its own panel feature. */
function define(tag: string, load: typeof real): typeof WarMonthYearPicker {
  class Custom extends WarMonthYearPicker {
    static override features = { ...WarMonthYearPicker.features, panel: { ...feature, load } };
  }
  customElements.define(tag, Custom);
  return Custom;
}

/** Server markup of an inline picker, with or without the calendar, renamed to `tag`. */
async function renderServer(tag: string, isFull: boolean): Promise<string> {
  const server = `${tag}-server`;
  const Server = define(server, never);
  if (isFull) provideFeatures(Server, { panel });
  const markup = await renderToString({ tag: server, attributes: { inline: true }, properties: { value: '2024-05' } });
  return markup.replaceAll(server, tag);
}

/**
 * Builds the element of the server markup as a browser does: shadow root first,
 * then connected. happy-dom neither parses it nor upgrades it faithfully, so
 * the client class must be defined already.
 */
function mount(markup: string, tag: string): WarMonthYearPicker {
  const source = document.createElement('template');
  source.innerHTML = markup;
  const server = source.content.querySelector(tag)!;
  const element = document.createElement(tag) as WarMonthYearPicker;
  for (const { name, value } of server.attributes) element.setAttribute(name, value);
  const template = server.querySelector('template')!;
  element.attachShadow({ mode: 'open' }).append(template.content);
  // The value is a property only: the app sets it again on the client.
  element.value = '2024-05';
  document.body.appendChild(document.createElement('form')).append(element);
  return element;
}

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));
const all = (el: WarMonthYearPicker, selector: string) => el.shadowRoot!.querySelectorAll(selector);

/** Lets a load and the updates it causes finish. */
async function settle(el: WarMonthYearPicker): Promise<void> {
  await flush();
  await el.updateComplete;
  await flush();
  await el.updateComplete;
}

describe('server rendered inline picker', () => {
  afterEach(() => document.body.replaceChildren());

  it('holds the first update until the calendar arrives, leaving the server nodes', async () => {
    const tag = 'war-myp-held';
    const markup = await renderServer(tag, true);
    let release = (): void => {};
    const gate = new Promise<void>((resolve) => (release = resolve));
    define(tag, () => gate.then(real));
    const element = mount(markup, tag);
    const cell = element.shadowRoot!.querySelector('.myp-cell');
    await flush();
    expect(element.hasUpdated).toBe(false);
    expect(element.value).toBe('2024-05');
    expect(all(element, '.myp-cell')).toHaveLength(12);
    release();
    await settle(element);
    expect(element.hasUpdated).toBe(true);
    expect(cell!.isConnected).toBe(true);
    expect(all(element, '[part=load-error]')).toHaveLength(0);
    expect(element.value).toBe('2024-05');
  });

  it('drops the server calendar, tells the failure and retries when the chunk is blocked', async () => {
    const tag = 'war-myp-blocked';
    const markup = await renderServer(tag, true);
    let fail = true;
    define(tag, () => (fail ? Promise.reject(new Error('offline')) : real()));
    const element = mount(markup, tag);
    await settle(element);
    expect(all(element, '[part=load-error]')).toHaveLength(1);
    expect(all(element, '.myp-popup')).toHaveLength(1);
    expect(all(element, '.myp-cell')).toHaveLength(0);
    expect(element.value).toBe('2024-05');
    fail = false;
    element.shadowRoot!.querySelector<HTMLElement>('[part=retry]')!.click();
    await settle(element);
    expect(all(element, '.myp-cell')).toHaveLength(12);
    expect(element.value).toBe('2024-05');
  });

  it('paints no calendar and loads nothing on the server with the normal entry', async () => {
    let loads = 0;
    const Server = define('war-myp-normal-server', () => {
      loads += 1;
      return never();
    });
    const markup = await renderToString({
      tag: 'war-myp-normal-server',
      attributes: { inline: true },
      properties: { value: '2024-05' },
    });
    expect(Server).toBeDefined();
    expect(markup).not.toContain('class="myp-popup"');
    expect(loads).toBe(0);
  });

  it('has the calendar drawn when updateComplete resolves after the normal server entry', async () => {
    const tag = 'war-myp-missing';
    const markup = await renderServer(tag, false);
    define(tag, () => Promise.resolve(panel));
    const element = mount(markup, tag);
    await element.updateComplete;
    expect(all(element, '.myp-cell')).toHaveLength(12);
  });
});
