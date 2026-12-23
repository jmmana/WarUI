/**
 * Toolbar, status bar, menus and issue summary of `<war-grid>`. Their code
 * downloads only when one of them is asked for.
 */
import type { WarGridChromeOptions } from './element-chrome.js';
import type { WarGridElement } from './element.js';
import type { WarGridValidationIssue } from './element-validation.js';
import { createLazyPart } from './lazy-part.js';

type Row = Record<string, unknown>;

export const chromePart = createLazyPart(() => import('./element-chrome.js'));

/** The list of validation issues, when the element shows one. */
export interface ElementIssueSummary {
  read(): readonly WarGridValidationIssue[];
  /** Keeps the redraw of the mounted list; `undefined` once it is gone. */
  bind(draw: (() => void) | undefined): void;
}

/** The mounted view the bars belong to. */
export interface ElementBarsView {
  /** Whether that view is still the one on screen. */
  isCurrent(): boolean;
  readonly releases: (() => void)[];
  fail(error: unknown): void;
}

export function mountElementBars(
  element: WarGridElement<Row>,
  options: WarGridChromeOptions,
  summary: ElementIssueSummary | undefined,
  view: ElementBarsView,
): void {
  const { toolbar, statusBar, headerMenu, contextMenu } = options;
  if (!(toolbar || statusBar || headerMenu || contextMenu || summary)) return;
  chromePart.use(
    (chrome) => {
      view.releases.push(chrome.mountChrome(element, options));
      if (!summary) return;
      const list = chrome.mountIssueSummary(element, options.texts);
      const draw = () => list.draw(summary.read());
      summary.bind(draw);
      draw();
      view.releases.push(() => {
        summary.bind(undefined);
        list.destroy();
      });
    },
    () => view.isCurrent(),
    (error) => view.fail(error),
  );
}
