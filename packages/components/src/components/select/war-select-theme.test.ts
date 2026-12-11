import { afterEach, describe, expect, it } from 'vitest';
import {
  auditBuiltInSchemes,
  createSelectTheme,
  inheritSelectPortalTheme,
  resolveSelectTheme,
  setStoredTheme,
  themeBootScript,
} from './select-theme.js';
import { create } from './select-test-kit.js';

afterEach(() => {
  document.body.replaceChildren();
  document.documentElement.removeAttribute('data-war-theme');
});

describe('WarSelect theming helpers', () => {
  it('SELE-A17-F05 auto follows the system and explicit values win', () => {
    const el = document.createElement('div');
    expect(resolveSelectTheme(el, 'auto', true)).toBe('dark');
    expect(resolveSelectTheme(el, 'auto', false)).toBe('light');
    expect(resolveSelectTheme(el, 'light', true)).toBe('light');
  });

  it('SELE-A17-F21 the nearest ancestor theme wins', () => {
    const outer = document.createElement('div');
    outer.setAttribute('data-war-theme', 'light');
    const inner = document.createElement('div');
    inner.setAttribute('data-war-theme', 'dark');
    const el = document.createElement('div');
    inner.append(el);
    outer.append(inner);
    expect(resolveSelectTheme(el, 'auto', false)).toBe('dark');
  });

  it('SELE-A17-F20 copies theme and direction to a portal root', () => {
    const host = document.createElement('div');
    host.setAttribute('dir', 'rtl');
    host.setAttribute('data-war-theme', 'dark');
    document.body.append(host);
    const portal = document.createElement('div');
    inheritSelectPortalTheme(host, portal);
    expect(portal.getAttribute('dir')).toBe('rtl');
    expect(portal.getAttribute('data-war-theme')).toBe('dark');
  });

  it('SELE-A17-F24 generates a token block and F26 audits contrast', () => {
    const theme = createSelectTheme({ color: `#${'1d4ed8'}` });
    expect(theme.css('.x')).toContain('--war-select-focus-color');
    const report = auditBuiltInSchemes();
    expect(report['high-contrast']?.every((c) => c.pass)).toBe(true);
  });

  it('SELE-A17-F25 applies a stored theme before paint', () => {
    setStoredTheme('dark');
    expect(document.documentElement.getAttribute('data-war-theme')).toBe(
      'dark',
    );
    expect(themeBootScript('k')).toContain('data-war-theme');
  });

  it('SELE-A17-F13 reflects unstyled', async () => {
    const el = await create({ unstyled: true });
    expect(el.hasAttribute('unstyled')).toBe(true);
  });
});
