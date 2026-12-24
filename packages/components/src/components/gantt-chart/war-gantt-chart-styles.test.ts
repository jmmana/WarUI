import { describe, expect, it } from 'vitest';
import { styles as baseline } from './features/baseline.js';
import { styles as links } from './features/links.js';
import { styles as pane } from './features/pane.js';
import { styles as text } from './features/text.js';
import { styles as toolbar } from './features/toolbar.js';
import { ganttBarStyles } from './gantt-bar-styles.js';
import { ganttStyles } from './gantt-styles.js';

const SHEETS = {
  ganttStyles,
  ganttBarStyles,
  baseline,
  links,
  pane,
  text,
  toolbar,
};

/** `left`, `margin-right`, `border-top-left-radius`, `text-align: right`… */
const PHYSICAL =
  /(^|[{;\s])([a-z-]*-)?(left|right)(-[a-z-]+)?\s*:|:\s*(left|right)\b/;

describe('GANT-A23-F15 styles', () => {
  for (const [name, sheet] of Object.entries(SHEETS))
    it(`${name} uses only logical sides`, () => {
      const css = sheet.cssText.replace(/\/\*[\s\S]*?\*\//g, '');
      expect(css.match(PHYSICAL)?.[0]).toBeUndefined();
    });
});
