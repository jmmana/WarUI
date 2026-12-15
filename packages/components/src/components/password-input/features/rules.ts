import type { WarPasswordInput } from '../war-password-input.js';
import { renderRules } from '../panels.js';

interface Internals {
  view(): Parameters<typeof renderRules>[0];
}

export function render(host: WarPasswordInput) {
  return renderRules(
    (host as unknown as Internals).view(),
    host.rules,
    host.ruleOrder,
  );
}
