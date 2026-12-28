import { describe, expect, it } from 'vitest';
import { dashboardTokenReference } from './dashboard-token-reference.js';
import { getDashboardStylesheet } from './dashboard-stylesheet.js';
import { dashboardStyles } from './dashboard-styles.js';
import { styles as pointerStyles } from './dashboard-pointer-styles.js';

const names = new Set(dashboardTokenReference.map((token) => token.name));
const strip = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '');
const css = strip(getDashboardStylesheet());
/** The look of the dashboard itself, without the base styles every element shares. */
const own = strip(`${dashboardStyles.cssText}${pointerStyles.cssText}`);

/** Properties that decide the look; the others place and size the boxes. */
const VISUAL =
  /^(color|background|background-color|border|border-color|border-radius|box-shadow|font|font-size|font-weight|opacity|outline|outline-color|outline-offset)$/;
/** Values that add no look of their own. */
const NEUTRAL =
  /^(none|0|inherit|transparent|currentcolor|0 0|auto|Highlight|CanvasText)$/i;

describe('dashboard token reference', () => {
  it('lists every token the stylesheets read, each once', () => {
    const used = css.match(/--war-dash-[a-z-]*[a-z]/g)!;
    expect([...new Set(used)].filter((name) => !names.has(name))).toEqual([]);
    expect(names.size).toBe(dashboardTokenReference.length);
    for (const token of dashboardTokenReference)
      expect(token.description).not.toBe('');
  });

  it('backs every visual value of the default look with a token', () => {
    const literal: string[] = [];
    for (const [, property, value] of own.matchAll(
      /(?<=[;{}]\s*)([a-z-]+):\s*([^;{}]+);/g,
    )) {
      const text = value!.trim();
      if (!VISUAL.test(property!) || NEUTRAL.test(text)) continue;
      if (
        !text.includes('var(--') &&
        !/Highlight|CanvasText|ButtonText/.test(text)
      )
        literal.push(`${property}: ${text}`);
    }
    // The step of the pulse animation is not a look a page would theme.
    expect(literal).toEqual(['opacity: 0.4']);
  });
});
