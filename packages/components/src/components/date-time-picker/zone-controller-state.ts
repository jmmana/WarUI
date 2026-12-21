import { type WarDateTimePickerValueMode, type WarDateTimePickerZoneFallback, type OffsetLabelFormat, type WarDateTimePickerGapPolicy, type WarDateTimePickerOverlapPolicy, type WarDateTimePickerZoneProvider, type ZoneMessageKey, resolveZoneId, parseZonedValue, expressInstant, providerOffset } from './zones.js';

/** What the picker exposes to its zone helper. */
export interface ZoneHost {
  displayTimeZone: string | undefined;
  valueTimeZone: string | undefined;
  timeZone: string | undefined;
  valueMode: WarDateTimePickerValueMode | undefined;
  timeZoneFallback: WarDateTimePickerZoneFallback | undefined;
  showOffsetLabel: boolean | undefined;
  offsetLabelFormat: OffsetLabelFormat | undefined;
  showZoneSelector: boolean | undefined;
  zoneChoices: readonly string[] | undefined;
  zoneSearch: boolean | undefined;
  zoneGroupBy: 'region' | 'offset' | 'none' | undefined;
  zoneLabelFormatter: ((id: string, offset: string) => string) | undefined;
  /** Instant of the committed value, when there is one. */
  zoneInstant(): number | null;
  zoneChangePolicy: 'keep-instant' | 'keep-wall' | undefined;
  gapPolicy: WarDateTimePickerGapPolicy | undefined;
  overlapPolicy: (WarDateTimePickerOverlapPolicy | 'prompt') | undefined;
  preserveInboundFormat: boolean | undefined;
  allowZoneInInput: boolean | undefined;
  abbreviationMap: Readonly<Record<string, number>> | undefined;
  timeZoneProvider: WarDateTimePickerZoneProvider | undefined;
  offsetLabelRounding: 'round' | 'truncate' | 'seconds' | undefined;
  announceAdjustments: boolean | undefined;
  announcementVerbosity: 'terse' | 'verbose' | undefined;
  zoneMessages: Partial<Record<ZoneMessageKey, string>> | undefined;
  /** Sets the committed value to an instant. */
  setZoneInstant(instant: number, overlap?: 'earlier' | 'later'): void;
  announceZone(text: string): void;
  requestUpdate(): void;
}

/** Fields, constructor and display-zone reads of the zone controller. */
export class ZoneControllerState {
  /** Offset kept from the last inbound value in `offset` mode. */
  preservedOffset: number | null = null;

  /** Inbound string, kept for lossless round trips. */
  protected inbound: string | undefined;

  /** A repeated wall time waiting for the user to choose which one. */
  pending: number | null = null;

  protected lastBad: string | undefined;

  protected previous: string | undefined;

  protected query = '';


  constructor(
    protected readonly host: ZoneHost,
    protected readonly emit: (name: string, detail: unknown) => void,
  ) {}


  /** The IANA zone dates are shown in. */
  displayZone(): string {
    const requested = this.host.displayTimeZone ?? this.host.timeZone;
    const found = resolveZoneId(
      requested,
      this.host.timeZoneFallback ?? 'UTC',
      this.previous,
    );
    if (!found.valid && this.lastBad !== requested) {
      this.lastBad = requested;
      queueMicrotask(() =>
        this.emit('invalid-time-zone', {
          zone: requested,
          fallback: found.zone,
        }),
      );
    }
    if (found.valid) this.previous = found.zone;
    return found.zone;
  }


  /** The zone the emitted value is written in; the display zone when not set. */
  valueZone(): string {
    return this.host.valueTimeZone === undefined
      ? this.displayZone()
      : resolveZoneId(this.host.valueTimeZone, 'UTC', this.displayZone()).zone;
  }


  /** Remembers the offset of an inbound string so `offset` mode can keep it. */
  capture(value: unknown): void {
    if (typeof value !== 'string') return;
    this.inbound = value;
    const parsed = parseZonedValue(value);
    if (parsed?.offset !== undefined && parsed.offset !== null)
      this.preservedOffset = parsed.offset;
  }


  /** The emitted string for an instant under the configured value mode. */
  express(instant: number): string | undefined {
    const mode = this.host.valueMode;
    if (!mode) return undefined;
    if (this.host.preserveInboundFormat && this.inbound !== undefined) {
      const kept = parseZonedValue(this.inbound);
      if (kept?.instant === instant) return this.inbound;
    }
    return expressInstant(instant, {
      mode,
      displayZone: this.displayZone(),
      valueZone: this.valueZone(),
      preservedOffset: this.preservedOffset,
    });
  }


  /** Extra fields for the value-change detail. */
  detail(instant: number | null): Record<string, unknown> {
    if (instant === null || !this.host.valueMode) return {};
    return {
      zoned: this.express(instant),
      displayTimeZone: this.displayZone(),
      valueTimeZone: this.valueZone(),
    };
  }


  /** Offset in minutes, through the provider when one is set. */
  offsetAt(instant: number, zone: string): number {
    return providerOffset(instant, zone, this.host.timeZoneProvider, (error) =>
      this.emit('provider-error', { error: String(error), zone }),
    );
  }
}
