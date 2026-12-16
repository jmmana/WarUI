/**
 * DateTimePicker time-zone display, zone selector, offset label, DST gap/overlap
 * handling, and typed-zone conversion.
 * Roadmap IDs: DATE-A07-F01, DATE-A07-F02, DATE-A07-F03, DATE-A07-F04,
 * DATE-A07-F05, DATE-A07-F06, DATE-A07-F07, DATE-A07-F08.
 */
import { ZoneController } from '../zones-ui.js';
import { expressInstant } from '../zones.js';
import type { WarDateTimePicker } from '../war-date-time-picker.js';

export { expressInstant };

const controllers = new WeakMap<WarDateTimePicker, ZoneController>();

export function controllerFor(host: WarDateTimePicker): ZoneController {
  let ctrl = controllers.get(host);
  if (!ctrl) {
    ctrl = new ZoneController(host, (name, detail) =>
      (host as unknown as { emit(n: string, d?: unknown): boolean }).emit(
        name,
        detail,
      ),
    );
    controllers.set(host, ctrl);
  }
  return ctrl;
}

export function mount(host: WarDateTimePicker): void {
  const ctrl = controllerFor(host);
  ctrl.capture(host.value ?? host.defaultValue);
  (host as unknown as { syncZoneConfig(): void }).syncZoneConfig();
}

export function render(host: WarDateTimePicker) {
  return controllerFor(host).render();
}
