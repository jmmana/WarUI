import { describe, expect, it } from 'vitest';
import {
  gridBootstrap5Theme,
  gridFollowsFrameworkVariables,
  gridFrameworkThemeCss,
} from './framework-themes.js';

describe('framework themes', () => {
  it('follows framework variables', () =>
    expect(gridFollowsFrameworkVariables(gridBootstrap5Theme)).toBe(true));
  it('dark selector', () =>
    expect(gridFrameworkThemeCss(gridBootstrap5Theme, true)).toContain(
      '[data-bs-theme="dark"] .war-grid',
    ));
  it('light selector', () =>
    expect(gridFrameworkThemeCss(gridBootstrap5Theme)).toMatch(
      /^\.war-grid \{/,
    ));
});
