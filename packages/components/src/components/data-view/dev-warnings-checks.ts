import { getClosestName } from './dev-warnings-names.js';
import type { WarDataViewWarningCode } from './dev-warnings-types.js';
import type { WarDataView } from './war-data-view.js';

/** One thing found by a check: `cause` tells it apart from others of its code. */
export interface Finding {
  code: WarDataViewWarningCode;
  cause: string;
  message: string;
  details: Record<string, unknown>;
}

const createFinding = (
  code: WarDataViewWarningCode,
  cause: string,
  message: string,
  details: Record<string, unknown>,
): Finding => ({ code, cause, message, details });

function getColumnFindings(view: WarDataView): Finding[] {
  const fields = (view.columns ?? []).map((column) => column.field);
  const repeated = fields.filter((field, at) => fields.indexOf(field) !== at);
  return [...new Set(repeated)].map((field) =>
    createFinding('WDV-W001', field, `Two columns have the field "${field}".`, {
      field,
    }),
  );
}

/** Selection counts as used only when the application asked for it. */
const isSelectionUsed = (view: WarDataView): boolean =>
  view.selectionMode !== 'none' &&
  Boolean(
    view.hasAttribute('selection-mode') ||
    view.selectionMode === 'single' ||
    view.selectionOptions ||
    view.onSelectionChange ||
    view.selectedKeys?.length,
  );

function getKeyFindings(view: WarDataView): Finding[] {
  const found: Finding[] = [];
  if (view.keyFn && view.keyField)
    found.push(
      createFinding('WDV-W005', '', 'keyFn is set, so keyField is ignored.', {
        keyField: view.keyField,
      }),
    );
  const hasKey = view.keyFn || view.keyField || view.fieldMap?.key;
  if (!hasKey && isSelectionUsed(view))
    found.push(
      createFinding('WDV-W002', '', 'Selection is used without a key.', {
        selectionMode: view.selectionMode,
      }),
    );
  return found;
}

function getPageFindings({ pageSize }: WarDataView): Finding[] {
  if (Number.isInteger(pageSize) && pageSize > 0) return [];
  const message = `pageSize is ${String(pageSize)}.`;
  return [createFinding('WDV-W003', String(pageSize), message, { pageSize })];
}

const getUnknownName = (name: string, suggestion: string): Finding =>
  createFinding(
    'WDV-W004',
    name,
    `"${name}" is not an option. Did you mean "${suggestion}"?`,
    { name, suggestion },
  );

/** Misspelt properties (not on a new element) and attributes of one element. */
function getNameFindings(view: WarDataView, fresh: WarDataView): Finding[] {
  const element = view.constructor as typeof WarDataView;
  const properties = new Set([...element.elementProperties.keys()].map(String));
  const attributes = new Set(element.observedAttributes);
  const found: Finding[] = [];
  for (const name of Object.keys(view)) {
    if (name in fresh || /^(_|on[A-Z])/.test(name)) continue;
    const suggestion = getClosestName(name, properties);
    if (suggestion) found.push(getUnknownName(name, suggestion));
  }
  for (const name of view.getAttributeNames()) {
    if (/^(data-|aria-)/.test(name)) continue;
    const suggestion = getClosestName(name, attributes);
    if (suggestion) found.push(getUnknownName(name, suggestion));
  }
  return found;
}

/** Every problem of one data view; `fresh` is a new element to compare with. */
export const getFindings = (
  view: WarDataView,
  fresh: WarDataView,
): Finding[] => [
  ...getColumnFindings(view),
  ...getKeyFindings(view),
  ...getPageFindings(view),
  ...getNameFindings(view, fresh),
];
