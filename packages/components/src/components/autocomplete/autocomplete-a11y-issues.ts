import type { AutocompleteHost } from './autocomplete-host.js';

/** Collects the accessibility problems of the rendered combobox. */
export function applyCollectA11yIssues(
  host: AutocompleteHost,
  issues: { rule: string; message: string }[],
  input: HTMLInputElement | null | undefined,
  attr: (n: string) => string | null,
  name: string,
): void {
  const root = host.shadowRoot;
  if (!input)
    issues.push({ rule: 'input', message: 'No input is rendered.' });
  else {
    if (attr('role') !== 'combobox')
      issues.push({
        rule: 'role',
        message: 'The input must have role combobox.',
      });
    if (!name)
      issues.push({
        rule: 'name',
        message: 'The input has no accessible name (set label).',
      });
    const controls = attr('aria-controls');
    if (!controls || !root?.getElementById(controls))
      issues.push({
        rule: 'controls',
        message: 'aria-controls does not point at the list.',
      });
    const active = attr('aria-activedescendant');
    if (active && !root?.getElementById(active))
      issues.push({
        rule: 'activedescendant',
        message: 'aria-activedescendant points at a missing option.',
      });
    if (
      host.open &&
      root?.querySelectorAll('[role=option]').length === 0 &&
      !root?.querySelector('[role=status]')
    )
      issues.push({
        rule: 'empty',
        message: 'An open list with no options needs a status message.',
      });
  }
}
