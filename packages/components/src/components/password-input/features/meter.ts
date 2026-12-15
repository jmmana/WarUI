import type { WarPasswordInput } from '../war-password-input.js';
import { renderMeter } from '../panels.js';

interface Internals {
  view(): Parameters<typeof renderMeter>[0];
}

export function render(host: WarPasswordInput) {
  return renderMeter(
    (host as unknown as Internals).view(),
    host.value ? host.score : 0,
    !!host.value,
    host.meterStyle,
  );
}
