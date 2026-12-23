import { type ZoneOption, commonZones, zoneOptions, searchZones, changeDisplayZone, resolveZoneId, type ZoneMessageKey, announceAdjustment } from './zones.js';
import { resolveZone } from '@warlockcode/warui-core/datetime/zone';
import { ZoneControllerState } from './zone-controller-state.js';


/** Zone options, selection and change notifications. */
export class ZoneControllerSelect extends ZoneControllerState {
  options(): ZoneOption[] {
    const at = this.host.zoneInstant() ?? 0;
    const ids = [...(this.host.zoneChoices ?? commonZones)];
    const list = zoneOptions(ids, at, {
      groupBy: this.host.zoneGroupBy ?? 'none',
      ...(this.host.zoneLabelFormatter
        ? { labelFormatter: this.host.zoneLabelFormatter }
        : {}),
    });
    return this.host.zoneSearch ? searchZones(list, this.query) : list;
  }


  select(zone: string): void {
    const from = this.displayZone();
    const instant = this.host.zoneInstant();
    this.host.displayTimeZone = zone;
    if (this.host.zoneChangePolicy === 'keep-wall' && instant !== null) {
      const moved = changeDisplayZone(
        instant,
        from,
        resolveZone(zone),
        'keep-wall',
        {
          ...(this.host.gapPolicy ? { gap: this.host.gapPolicy } : {}),
        },
      );
      if (moved.instant !== null) this.host.setZoneInstant(moved.instant);
    }
  }


  /** Reports a display zone change, from the picker's update cycle. */
  changed(previous: string | undefined): void {
    const from = resolveZoneId(previous, 'UTC').zone;
    const to = this.displayZone();
    if (from === to) return;
    this.emit('display-time-zone-change', { from, to });
    this.tell('zoneChanged', {});
  }


  protected tell(
    key: ZoneMessageKey,
    values: { time?: string; requested?: string },
  ): void {
    if (!this.host.announceAdjustments) return;
    const text = announceAdjustment(
      key,
      { ...values, zone: this.displayZone() },
      {
        ...(this.host.announcementVerbosity
          ? { verbosity: this.host.announcementVerbosity }
          : {}),
        ...(this.host.zoneMessages ? { messages: this.host.zoneMessages } : {}),
      },
    );
    this.host.announceZone(text);
  }
}
