import type { WarAccordionItem } from './war-accordion-item.js';
import type { WarAccordion } from './war-accordion.js';

export type WarAccordionSelectorFormat = 'testid' | 'role' | 'css';

export type WarAccordionInspectPart = 'root' | 'item' | 'trigger' | 'panel';


export interface WarAccordionInspectEntry {
  part: WarAccordionInspectPart;
  element: HTMLElement;
  testId: string | null;
  state: string;
  selector: string;
}

export interface WarAccordionSelectorCopy {
  part: WarAccordionInspectPart;
  selector: string;
}

export interface WarAccordionInspectorOptions {
  format?: WarAccordionSelectorFormat;
  onSelectorCopy?: (copy: WarAccordionSelectorCopy) => void;
}


/** Runs get name of. */
const getNameOf = (item: WarAccordionItem): string =>
  (item.header || item.getAttribute('value') || '').trim();


/** Runs get selector for. */
function getSelectorFor(
  part: WarAccordionInspectPart,
  element: HTMLElement,
  item: WarAccordionItem | undefined,
  format: WarAccordionSelectorFormat,
  scope: string,
): string {
  const testId = element.getAttribute('data-testid');
  if (format === 'testid')
    return testId ? `[data-testid="${testId}"]` : `${scope} ${part}`;
  if (format === 'role') {
    const name = item ? getNameOf(item) : '';
    if (part === 'trigger')
      return `getByRole('button', { name: '${name}', expanded: ${item?.expanded ?? false} })`;
    if (part === 'panel') return `getByRole('region', { name: '${name}' })`;
    if (part === 'item') return `getByRole('heading', { name: '${name}' })`;
    return `getByRole('group')`;
  }
  const value = item?.getAttribute('value');
  if (part === 'root') return scope;
  const base = `${scope} war-accordion-item[value="${value}"]`;
  return part === 'item' ? base : `${base} ::part(${part})`;
}


/** Lists every inspectable part with its test ID, state and selector. */
export function getInspectAccordion(
  accordion: WarAccordion,
  format: WarAccordionSelectorFormat = 'testid',
): WarAccordionInspectEntry[] {
  const scope = accordion.id
    ? `war-accordion-list#${accordion.id}`
    : 'war-accordion-list';
  const entries: WarAccordionInspectEntry[] = [
    {
      part: 'root',
      element: accordion,
      testId: accordion.getAttribute('data-testid'),
      state: 'root',
      selector: getSelectorFor('root', accordion, undefined, format, scope),
    },
  ];
  for (const item of accordion.getItems()) {
    const state = item.expanded ? 'open' : 'closed';
    const parts: [WarAccordionInspectPart, HTMLElement | null][] = [
      ['item', item],
      ['trigger', item.shadowRoot?.querySelector('[part=trigger]') ?? null],
      ['panel', item.shadowRoot?.querySelector('.panel') ?? null],
    ];
    for (const [part, element] of parts)
      if (element)
        entries.push({
          part,
          element,
          testId: element.getAttribute('data-testid'),
          state,
          selector: getSelectorFor(part, element, item, format, scope),
        });
  }
  return entries;
}


export interface WarTestInspector {
  readonly active: boolean;
  format: WarAccordionSelectorFormat;
  enable(): void;
  disable(): void;
  copy(part: WarAccordionInspectPart, element: HTMLElement): string | undefined;
}


/**
 * Opt-in overlay: outlines are aria-hidden and ignore pointer events, so layout,
 * focus order and the accessibility tree stay untouched. Import it explicitly.
 */
export function createWarTestInspector(
  accordion: WarAccordion,
  options: WarAccordionInspectorOptions = {},
): WarTestInspector {
  let overlay: HTMLElement | undefined;
  const inspector: WarTestInspector = {
    format: options.format ?? 'testid',
    get active() {
      return overlay !== undefined;
    },
    enable() {
      if (overlay) return;
      overlay = accordion.ownerDocument.createElement('div');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.setAttribute('data-war-inspector', '');
      overlay.setAttribute('inert', '');
      for (const entry of getInspectAccordion(accordion, inspector.format)) {
        const mark = accordion.ownerDocument.createElement('span');
        mark.setAttribute('data-part', entry.part);
        mark.setAttribute('data-state', entry.state);
        mark.textContent = entry.selector;
        overlay.append(mark);
      }
      accordion.after(overlay);
    },
    disable() {
      overlay?.remove();
      overlay = undefined;
    },
    copy(part, element) {
      const entry = getInspectAccordion(accordion, inspector.format).find(
        (candidate) => candidate.part === part && candidate.element === element,
      );
      if (!entry) return undefined;
      options.onSelectorCopy?.({ part, selector: entry.selector });
      return entry.selector;
    },
  };
  return inspector;
}
export { getInspectAccordion as inspectAccordion };
