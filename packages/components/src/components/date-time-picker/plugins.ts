import type { CSSResult, TemplateResult } from 'lit';
import type { ClockUnit } from './time-panel.js';

/**
 * What the picker needs from an optional time panel (clock, stepper and
 * column keyboard navigation). The implementation lives in `time-panel-plugin.ts`
 * so a bundle that imports only the element does not carry it.
 */
export interface WarDateTimePickerTimePanel {
  readonly onColumnKey: (event: KeyboardEvent) => void;
  setUnit(unit: ClockUnit): void;
  clock(): TemplateResult;
  stepper(): TemplateResult;
  dispose(): void;
}

/** Optional parts of the picker; each is installed by importing its own entry. */
export interface WarDateTimePickerThemePart {
  tokens: readonly string[];
  onAccent(accent: string): string;
  decorate(
    root: ParentNode,
    classNames: Record<string, string> | undefined,
    slotStyles: Record<string, string> | undefined,
  ): void;
}

export interface WarDateTimePickerParts {
  /** Theme tokens, accent contrast and class or style injection into parts. */
  theme?: WarDateTimePickerThemePart;
  /** Creates the time panel for one picker. */
  timePanel?: (host: never) => WarDateTimePickerTimePanel;
  /** Styles of the time panel, adopted by each picker that uses it. */
  timePanelStyles?: CSSResult;
  /** Theme, appearance and extra-cell styles. */
  styles?: CSSResult[];
}

export const pickerParts: WarDateTimePickerParts = {};

const adopted = new WeakMap<ShadowRoot, Set<CSSResult>>();

/** Adds a stylesheet that was registered after the element was defined. */
export function adoptPartStyles(root: ShadowRoot, styles?: CSSResult): void {
  if (!styles) return;
  let done = adopted.get(root);
  if (!done) adopted.set(root, (done = new Set()));
  if (done.has(styles)) return;
  done.add(styles);
  const sheet = styles.styleSheet;
  if (sheet && 'adoptedStyleSheets' in root) {
    root.adoptedStyleSheets = [...root.adoptedStyleSheets, sheet];
  } else {
    const el = root.ownerDocument.createElement('style');
    el.textContent = styles.cssText;
    root.append(el);
  }
}
