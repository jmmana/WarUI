import { afterEach, expect, test, vi } from 'vitest';
import {
  fakeCanvas,
  makeViewer,
  openPages,
} from './viewer-test-kit.js';

afterEach(() => document.body.replaceChildren());

const markdown = (text: string) => new File([text], 'doc.md');
const layer = (el: Awaited<ReturnType<typeof makeViewer>>, name: string) =>
  el.getPageElement(1)!.querySelector<HTMLElement>(`.layer-${name}`)!;
const isHidden = (part: Element) => !!part.closest('[aria-hidden="true"]');
const items = () => [{ text: 'Hello', x: 0, y: 0, width: 40, height: 12 }];

test('a text document is exposed to assistive technology', async () => {
  const el = await makeViewer({});
  await el.load(new Blob(['First line\nSecond line'], { type: 'text/plain' }));
  await vi.waitFor(() =>
    expect(el.getPageElement(1)?.querySelector('.page-text')).toBeTruthy(),
  );
  const page = el.getPageElement(1)!.querySelector('.page-text')!;
  expect(page.textContent).toContain('Second line');
  expect(isHidden(page)).toBe(false);
});

test('Markdown keeps headings, links and lists, none of them hidden', async () => {
  const el = await makeViewer({});
  await el.load(markdown('# Title\n\n- one\n- [two](https://example.com)'));
  await vi.waitFor(() =>
    expect(el.getPageElement(1)?.querySelector('h1')).toBeTruthy(),
  );
  const page = el.getPageElement(1)!;
  for (const selector of ['h1', 'ul', 'li', 'a[href]'])
    expect(isHidden(page.querySelector(selector)!)).toBe(false);
});

test('a linked picture without text is not hidden with its link', async () => {
  const el = await makeViewer({});
  await el.load(markdown('[![Chart](chart.png)](https://example.com)'));
  await vi.waitFor(() =>
    expect(el.getPageElement(1)?.querySelector('a')).toBeTruthy(),
  );
  expect(isHidden(el.getPageElement(1)!.querySelector('a')!)).toBe(false);
});

test('a painted page stays hidden and its text layer is exposed', async () => {
  const fake = fakeCanvas();
  const el = await openPages([
    { width: 100, height: 100, paint: () => undefined, getTextItems: items },
  ]);
  expect(layer(el, 'canvas').getAttribute('aria-hidden')).toBe('true');
  expect(layer(el, 'text').hasAttribute('aria-hidden')).toBe(false);
  fake.restore();
});

test('a picture drawn as DOM stays hidden', async () => {
  const el = await openPages([
    {
      render: (host: HTMLElement) =>
        host.append(document.createElement('canvas')),
    },
  ]);
  expect(layer(el, 'canvas').getAttribute('aria-hidden')).toBe('true');
});

test('text drawn as DOM is read once, never again from the text layer', async () => {
  const el = await openPages([
    {
      render: (host: HTMLElement) => {
        host.textContent = 'Hello';
      },
      getTextItems: items,
    },
  ]);
  expect(layer(el, 'canvas').hasAttribute('aria-hidden')).toBe(false);
  expect(layer(el, 'text').getAttribute('aria-hidden')).toBe('true');
  el.layers = { canvas: false };
  await vi.waitFor(() =>
    expect(layer(el, 'text').hasAttribute('aria-hidden')).toBe(false),
  );
});

const labelled = (markup: string) => ({
  render: (host: HTMLElement) => {
    host.append(document.createElement('canvas'));
    host.insertAdjacentHTML('beforeend', markup);
  },
  getTextItems: items,
});

test('a label over a picture does not hide the text of the page', async () => {
  const el = await openPages([labelled('<span>Confidential</span>')]);
  expect(layer(el, 'text').hasAttribute('aria-hidden')).toBe(false);
  expect(layer(el, 'canvas').getAttribute('aria-hidden')).toBe('true');
  el.layers = { text: false };
  await vi.waitFor(() =>
    expect(layer(el, 'canvas').hasAttribute('aria-hidden')).toBe(false),
  );
});

test('a link over a picture is exposed, and so is the text of the page', async () => {
  const el = await openPages([labelled('<a href="#source">Source</a>')]);
  expect(isHidden(layer(el, 'canvas').querySelector('a')!)).toBe(false);
  expect(isHidden(layer(el, 'text').querySelector('span')!)).toBe(false);
});
