import { afterEach, describe, expect, it } from 'vitest';
import { WarFileUploader } from './war-file-uploader.js';
import {
  formatBytes,
  formatDate,
  plural,
  pseudo,
  truncateMiddle,
  typeLabels,
} from './format.js';
import { contrast, createTheme } from './theme.js';

async function create(props: Partial<WarFileUploader> = {}) {
  const el = new WarFileUploader();
  Object.assign(el, { multiple: true, ...props });
  document.body.append(el);
  await el.updateComplete;
  return el;
}
const f = (name: string, size = 1500) =>
  new File(['x'.repeat(size)], name, { lastModified: 0 });
const text = (el: WarFileUploader) => el.shadowRoot?.textContent ?? '';
const hex = (digits: string): string => `#${digits}`;
afterEach(() => document.body.replaceChildren());

describe('theming (A08)', () => {
  it('F01/F03/F04/F08/F09 reflect style attributes', async () => {
    const el = await create({
      density: 'compact',
      size: 'lg',
      theme: 'high-contrast',
      dropzoneStyle: 'filled',
      progressStyle: 'thin',
    });
    expect(
      ['density', 'size', 'theme', 'dropzone-style', 'progress-style'].map(
        (a) => el.getAttribute(a),
      ),
    ).toEqual(['compact', 'lg', 'high-contrast', 'filled', 'thin']);
  });
  it('F01/F12 exports tokens', async () => {
    const el = await create();
    expect(Object.keys(el.exportTokens())).toContain('--war-uploader-accent');
  });
  it('F05 exposes parts', async () => {
    const el = await create();
    el.addFiles([f('a.txt')]);
    await el.updateComplete;
    for (const part of ['dropzone', 'item', 'name', 'size'])
      expect(el.shadowRoot?.querySelector(`[part~="${part}"]`)).not.toBeNull();
  });
  it('F06 sets a state attribute', async () => {
    const el = await create();
    expect(el.dataset.state).toBe('idle');
    el.addFiles([f('a.txt')]);
    await el.updateComplete;
    expect(el.dataset.state).toBe('has-files');
  });
  it('F07 brand theme reports contrast', () => {
    const t = createTheme({ brand: hex('0b5cff'), radius: 12 });
    expect(t.tokens['--war-uploader-radius']).toBe('12px');
    expect(t.contrast.passes).toBe(true);
    expect(createTheme({ brand: hex('ffff00') }).contrast.passes).toBe(false);
    expect(contrast(0, 0xffffff)).toBeCloseTo(21, 0);
  });
  it('F10 item templates replace the row content', async () => {
    const { html } = await import('lit');
    const el = await create({ itemTemplate: (i) => html`<em>${i.name}!</em>` });
    el.addFiles([f('a.txt')]);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('em')?.textContent).toBe('a.txt!');
    expect(
      el.shadowRoot?.querySelector('[data-action="remove"]'),
    ).not.toBeNull();
  });
});

describe('i18n (A09)', () => {
  it('F02 setMessages changes texts', async () => {
    const el = await create();
    el.setMessages({ fileBrowse: 'Pick' });
    await el.updateComplete;
    expect(text(el)).toContain('Pick');
  });
  it('F03 sizes and numbers follow locale and units', () => {
    expect(formatBytes(1500, { locale: 'en' })).toBe('1.5 kB');
    expect(formatBytes(1536, { locale: 'de', units: 'binary' })).toBe(
      '1,5 KiB',
    );
    expect(
      formatBytes(1500, { locale: 'en', numberingSystem: 'arab' }),
    ).toContain('١');
  });
  it('F04 dates and relative times', () => {
    expect(
      formatDate(0, { locale: 'en', timeZone: 'UTC', style: 'short' }),
    ).toContain('1/1/70');
    expect(
      formatDate(0, { locale: 'en', style: 'relative', now: 3 * 86400 * 1000 }),
    ).toBe('3 days ago');
  });
  it('F05/F06 names stay readable', async () => {
    expect(truncateMiddle('very-long-report-name.pdf', 12)).toMatch(/…/);
    expect(truncateMiddle('very-long-report-name.pdf', 12)).toHaveLength(12);
    const el = await create({ maxNameLength: 10, normalizeName: true });
    el.addFiles([f('café-menu-del-dia.txt')]);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('bdi')?.textContent).toHaveLength(10);
  });
  it('F07 plural forms', () => {
    const forms = { one: '{count} file', other: '{count} files' };
    expect(plural(1, forms, 'en')).toBe('1 file');
    expect(plural(3, forms, 'en')).toBe('3 files');
  });
  it('F10 localised type names', async () => {
    expect(typeLabels('.pdf, image/*', { 'image/*': 'Imágenes' })).toBe(
      'PDF, Imágenes',
    );
    const el = await create({ accept: '.pdf', showTypes: true });
    expect(el.shadowRoot?.querySelector('[part="types"]')?.textContent).toBe(
      'PDF',
    );
  });
  it('F11 pseudo-locale expands and marks text', async () => {
    expect(pseudo('Hello {name}')).toMatch(/^\[ĥéļļö \{name\} ~+\]$/);
    const el = await create({ pseudoLocale: true });
    expect(text(el)).toContain('[');
  });
});

describe('accessibility (A07)', () => {
  it('F03 announces status changes, grouping bursts', async () => {
    const el = await create({ announce: true });
    el.addFiles([f('a.txt')]);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[aria-live]')?.textContent).toContain(
      'a.txt',
    );
    el.addFiles([f('b'), f('c'), f('d'), f('e')]);
    await el.updateComplete;
    expect(el.shadowRoot?.querySelector('[aria-live]')?.textContent).toMatch(
      /^4 /,
    );
  });
  it('F05 links errors to the drop zone and focuses the first', async () => {
    const el = await create({ accept: '.pdf' });
    el.addFiles([f('a.txt')]);
    await el.updateComplete;
    const zone = el.shadowRoot?.querySelector('.dropzone');
    expect(zone?.getAttribute('aria-invalid')).toBe('true');
    expect(
      el.shadowRoot?.getElementById(
        zone?.getAttribute('aria-errormessage') ?? '',
      ),
    ).not.toBeNull();
    el.focusFirstError();
    expect(el.shadowRoot?.activeElement?.getAttribute('part')).toBe('error');
  });
  it('F06 arrow keys move between rows', async () => {
    const el = await create();
    el.addFiles([f('a'), f('b'), f('c')]);
    await el.updateComplete;
    const rows = el.shadowRoot?.querySelectorAll('li');
    rows?.[0]?.focus();
    rows?.[0]?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }),
    );
    expect(el.shadowRoot?.activeElement).toBe(rows?.[1]);
    rows?.[1]?.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'End', bubbles: true }),
    );
    expect(el.shadowRoot?.activeElement).toBe(rows?.[2]);
  });
  it('F07 focus returns to the drop zone after removing', async () => {
    const el = await create();
    el.addFiles([f('a')]);
    el.removeItem(el.items[0]?.id ?? '');
    await el.updateComplete;
    await new Promise((r) => setTimeout(r, 0));
    expect(el.shadowRoot?.activeElement?.classList.contains('dropzone')).toBe(
      true,
    );
  });
  it('F11/F12 motion and touch targets reflect', async () => {
    const el = await create({ motion: 'reduce', touchTargets: true });
    expect(el.getAttribute('motion')).toBe('reduce');
    expect(el.hasAttribute('touch-targets')).toBe(true);
  });
});
