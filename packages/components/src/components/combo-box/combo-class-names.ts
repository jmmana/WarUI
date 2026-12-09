import { unsafeCSS, type CSSResult, type CSSResultGroup } from 'lit';
import { devWarn } from '../../base/dev-warn.js';

export interface WarComboBoxPartState {
  part: string;
  selected: boolean;
  active: boolean;
  disabled: boolean;
}
export type WarComboBoxClassName =
  string | ((state: WarComboBoxPartState) => string | undefined);
export type WarComboBoxClassNames = Record<string, WarComboBoxClassName>;

const applied = new WeakMap<Element, string[]>();

/**
 * Adds the classes from `map` to every element whose first `part` token is the
 * key. Default classes are kept; classes added earlier are swapped out. Unknown
 * keys warn once in development.
 */
export function applyClassNames(
  root: ParentNode,
  map: WarComboBoxClassNames | undefined,
  warned: Set<string>,
): void {
  const elements = root.querySelectorAll('[part]');
  const known = new Set<string>();
  for (const element of elements) {
    const part = element.getAttribute('part')!.split(/\s+/)[0]!;
    known.add(part);
    const entry = map?.[part];
    const state: WarComboBoxPartState = {
      part,
      selected: element.getAttribute('aria-selected') === 'true',
      active: element.hasAttribute('data-active'),
      disabled: element.getAttribute('aria-disabled') === 'true',
    };
    const wanted = (typeof entry === 'function' ? entry(state) : entry)
      ?.split(/\s+/)
      .filter(Boolean);
    for (const name of applied.get(element) ?? [])
      if (!wanted?.includes(name)) element.classList.remove(name);
    if (wanted?.length) {
      element.classList.add(...wanted);
      applied.set(element, wanted);
    } else applied.delete(element);
  }
  for (const key of Object.keys(map ?? {}))
    if (!known.has(key) && !warned.has(key)) {
      warned.add(key);
      devWarn('war-combo-box', `classNames: no part named "${key}".`);
    }
}

const flatten = (group: CSSResultGroup): CSSResult[] =>
  Array.isArray(group)
    ? (group as CSSResultGroup[]).flatMap(flatten)
    : [group as CSSResult];

/** Puts every stylesheet of `group` inside the `war-components` cascade layer. */
export function layered(group: CSSResultGroup): CSSResult {
  return unsafeCSS(
    `@layer war-components {${flatten(group)
      .map((sheet) => sheet.cssText)
      .join('\n')}}`,
  );
}
