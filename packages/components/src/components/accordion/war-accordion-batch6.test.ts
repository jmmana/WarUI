import { afterEach, expect, it } from 'vitest';
import './war-accordion.js';
import { WarTheme } from './accordion-theme.js';

afterEach(() => {
  for (const name of WarTheme.names()) WarTheme.unregister(name);
});

it('ACCO-A08-F21 exports DTCG and CSS, overridden-only', () => {
  WarTheme.register('brandx', {
    extends: 'light',
    tokens: { '--war-color-surface': '#123456' },
  });
  const dtcg = JSON.parse(WarTheme.export('brandx', 'dtcg')) as Record<
    string,
    { $value: string; $type: string }
  >;
  expect(dtcg['war-color-surface']).toEqual({
    $value: '#123456',
    $type: 'color',
  });
  const css = WarTheme.export('brandx', 'css');
  expect(css).toContain('--war-color-surface: #123456;');
  const diff = JSON.parse(
    WarTheme.export('brandx', 'dtcg', { overriddenOnly: true }),
  ) as Record<string, unknown>;
  expect(Object.keys(diff)).toEqual(['war-color-surface']);
});
