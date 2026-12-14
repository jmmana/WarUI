// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { ssrFixtures, type SsrFixture } from './fixtures.js';
import { renderFixture } from './render.js';

describe('server rendering without a DOM', () => {
  for (const [key, fixture] of Object.entries<SsrFixture>(ssrFixtures))
    it(`renders ${key} to Declarative Shadow DOM, deterministically`, async () => {
      expect(typeof (globalThis as { document?: unknown }).document).toBe(
        'undefined',
      );
      const markup = await renderFixture(fixture);
      expect(markup).toContain(`<${fixture.tag}`);
      expect(markup).toContain('<template shadowroot');
      // Generated ids differ between renders; the content must not.
      const stable = (text: string) => text.replace(/war-[\w-]*?-\d+/g, 'id');
      expect(stable(await renderFixture(fixture))).toBe(stable(markup));
    });

  it('puts names, values and roles in the first response', async () => {
    const html = async (key: keyof typeof ssrFixtures) =>
      renderFixture(ssrFixtures[key]);
    expect(await html('text-box')).toMatch(/<label[\s\S]*Email/);
    expect(await html('text-box')).toContain('value="ada@example.com"');
    expect(await html('text-box')).toContain('aria-describedby');
    expect(await html('gauge')).toContain('aria-valuenow="72"');
    expect(await html('alert-dialog-open')).toContain('role="alertdialog"');
    const closed = await html('combo-box');
    expect(closed).toContain('value="Medium"');
    expect(closed).toContain('aria-expanded="false"');
    expect(closed).toContain('role="combobox"');
    expect(closed).not.toContain('role="option"');
    const open = await html('combo-box-open');
    expect(open).toContain('aria-expanded="true"');
    expect(open).toContain('role="option"');
    expect(await html('tabs')).toContain('Rendered on the server.');
    expect(await html('sidebar')).toContain('aria-current="page"');
    expect(await html('timeline')).toContain('Design approved');
    expect(await html('masked-input')).toContain('1234-5678');
    const splitter = await html('splitter');
    expect(splitter).toContain('role="separator"');
    expect(splitter).toContain('Files');
    expect(splitter).toContain('Build succeeded');
    const carousel = await html('carousel');
    expect(carousel).toContain('role="region"');
    expect(carousel).toContain('aria-roledescription="carousel"');
    expect(carousel).toContain('3 of 6');
    expect(carousel).toContain('alt="Product 1"');
    expect(await html('carousel-active')).toContain('active-index="2"');
    expect(await html('split-button')).toContain('Publish');
  });
});
