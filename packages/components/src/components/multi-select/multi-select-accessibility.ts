import type { MultiSelectAuditIssue } from './ms-quality.js';
import type { MultiSelectHost } from './multi-select-host.js';
import type { WarMultiSelect } from './war-multi-select.js';
import { multiSelectTotalText } from './ms-async.js';
import { msInterpolate } from './ms-i18n.js';
import { multiSelectIsRtl } from './ms-keys.js';
import { multiSelectAuditA11y, multiSelectPseudoLocalize } from './ms-quality.js';
import { multiSelectClamp, multiSelectLabelOf } from './ms-safety.js';

/** Executes message for WarMultiSelect. */
export function message(host: MultiSelectHost, key: string, fallback: string, params: Record<string, string | number> = {},): string {
  return msInterpolate(host.messages?.[key] ?? fallback, params, host.locale);
}

/** Executes announceText for WarMultiSelect. */
export function announceText(host: MultiSelectHost, text: string): void {
  host.announcement = text;
  host.lastLogged = text;
  host.announcementLog.add(text);
  host.emit('announce', { text, politeness: host.announcePoliteness });
  host.requestUpdate();
}

/** Executes pseudo for WarMultiSelect. */
export function pseudo(host: MultiSelectHost, text: string): string {
  return multiSelectPseudoLocalize(text);
}

/** Executes ariaState for WarMultiSelect. */
export function ariaState(host: MultiSelectHost): Record<string, Record<string, string>> {
  const grab = (el: Element | null | undefined): Record<string, string> =>
    Object.fromEntries(
      [...(el?.attributes ?? [])]
        .filter((a) => a.name.startsWith('aria-') || a.name === 'role')
        .map((a) => [a.name, a.value]),
    );
  const root = host.renderRoot;
  const activeId = root
    .querySelector('[role=combobox]')
    ?.getAttribute('aria-activedescendant');
  return {
    input: grab(root.querySelector('[role=combobox]')),
    listbox: grab(root.querySelector('[role=listbox]')),
    activeOption: grab(
      activeId ? root.querySelector(`#${CSS.escape(activeId)}`) : null,
    ),
  };
}

/** Computes totalText for WarMultiSelect. */
export function totalText(host: MultiSelectHost): string {
  return multiSelectTotalText(
    host.results.length,
    host.serverTotal,
    host.totalTemplate,
    host.locale || undefined,
  );
}

/** Executes chipElements for WarMultiSelect. */
export function chipElements(host: MultiSelectHost): HTMLElement[] {
  return [...host.renderRoot.querySelectorAll<HTMLElement>('[part~=chip]')];
}

/** Executes isRtl for WarMultiSelect. */
export function isRtl(host: MultiSelectHost): boolean {
  return host.dir === 'rtl' || multiSelectIsRtl(host);
}

/** Executes labelFor for WarMultiSelect. */
export function labelFor(host: MultiSelectHost, item: unknown): string | undefined {
  const text = multiSelectLabelOf(
    item,
    host.textField || 'label',
    host.labelFallback,
    '(no label)',
    host.valueField || 'value',
  );
  if (text === undefined || host.maxLabelLength <= 0) return text;
  return multiSelectClamp(text, host.maxLabelLength).text;
}

/** Executes runA11yAudit for WarMultiSelect. */
export function runA11yAudit(host: MultiSelectHost): MultiSelectAuditIssue[] {
  return multiSelectAuditA11y(host.renderRoot, host.label || undefined);
}

/** Executes labelOf for WarMultiSelect. */
export function labelOf(host: MultiSelectHost, value: unknown): string {
  return (
    host.optionModel.find(value)?.label ??
    host.labelCache.get(value) ??
    (typeof value === 'string' || typeof value === 'number'
      ? String(value)
      : '')
  );
}
