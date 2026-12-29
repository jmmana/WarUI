/** Every view and state of the picker, right-to-left beside left-to-right (DATE-A15-F26). */
import type { Feature } from './datetime-feature.js';
import type { Harness } from './datetime-example.js';

const now = () => Date.UTC(2024, 2, 15, 10, 0);
const DAY = '2024-03-15';
const inline = { mode: 'date', display: 'inline', defaultValue: DAY };

/** The properties of one tile per view and state; the key names the tile. */
export const RTL_GALLERY_STATES: Record<string, Record<string, unknown>> = {
  input: { mode: 'date', defaultValue: DAY },
  popup: { mode: 'date', display: 'popup', defaultValue: DAY },
  day: inline,
  month: { ...inline, startView: 'month' },
  year: { ...inline, startView: 'year' },
  decade: { ...inline, startView: 'decade', maxView: 'decade' },
  time: { mode: 'time', display: 'inline', defaultValue: '10:30' },
  range: { mode: 'date', display: 'inline', selection: 'range', defaultRangeValue: { start: '2024-03-06', end: '2024-03-19' } },
  'multi-month': { ...inline, numberOfMonths: 2 },
  disabled: { ...inline, disabled: true },
  error: { mode: 'date', defaultValue: DAY, errorMessage: 'Error' },
  compact: { ...inline, density: 'compact' },
};

/** Draws the chosen state in both directions for one locale and theme. */
function renderGallery(h: Harness, grid: HTMLElement, chosen: { locale: string; theme: string; view: string }): void {
  grid.setAttribute('data-war-theme', chosen.theme);
  grid.replaceChildren();
  for (const [view, props] of Object.entries(RTL_GALLERY_STATES)) {
    if (chosen.view !== 'all' && chosen.view !== view) continue;
    for (const dir of ['rtl', 'ltr']) {
      const tile = h.doc.createElement('war-date-time-picker') as Harness['el'];
      Object.assign(tile, { ...props, now, locale: chosen.locale, label: `${view} ${dir}` });
      tile.setAttribute('dir', dir);
      tile.setAttribute('data-tile', `${view}-${dir}`);
      grid.append(tile);
    }
  }
}

export const rtlGalleryDemo: Feature = {
  title: 'Right-to-left gallery',
  behaviour: 'Each view and state is drawn right-to-left beside left-to-right, with a fixed date. Filter by view and pick a locale and a theme.',
  props: { ...inline, now },
  setup: (h) => {
    const grid = h.doc.createElement('div');
    grid.style.cssText = 'display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1rem;align-items:start';
    h.el.after(grid);
    const chosen = { locale: 'ar-EG', theme: 'light', view: 'day' };
    const offer = (key: keyof typeof chosen, values: readonly string[]) => {
      for (const value of values)
        h.button(`${key} = ${value}`, () => {
          chosen[key] = value;
          renderGallery(h, grid, chosen);
        });
    };
    offer('view', ['all', ...Object.keys(RTL_GALLERY_STATES)]);
    offer('locale', ['ar-EG', 'he-IL', 'fa-IR']);
    offer('theme', ['light', 'dark', 'high-contrast']);
    renderGallery(h, grid, chosen);
  },
};
