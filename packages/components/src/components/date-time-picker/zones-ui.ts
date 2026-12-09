import { html, nothing, type TemplateResult } from 'lit';
import {
  instantToWall,
  resolveZone,
  wallToInstant,
} from '@warlockcode/warui-core';
import {
  announceAdjustment,
  changeDisplayZone,
  providerOffset,
  resolveWall,
  splitZoneSuffix,
  type Resolved,
  type WarDateTimePickerGapPolicy,
  type WarDateTimePickerOverlapPolicy,
  type WarDateTimePickerZoneProvider,
  type ZoneMessageKey,
  commonZones,
  expressInstant,
  formatOffset,
  offsetMinutes,
  parseZonedValue,
  resolveZoneId,
  searchZones,
  zoneOptions,
  type OffsetLabelFormat,
  type WarDateTimePickerValueMode,
  type WarDateTimePickerZoneFallback,
  type ZoneOption,
} from './zones.js';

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

/** Zone behaviour of the date-time picker, kept out of the main component file. */
export class ZoneController {
  /** Offset kept from the last inbound value in `offset` mode. */
  preservedOffset: number | null = null;
  /** Inbound string, kept for lossless round trips. */
  private inbound: string | undefined;
  /** A repeated wall time waiting for the user to choose which one. */
  pending: number | null = null;
  private lastBad: string | undefined;
  private previous: string | undefined;
  private query = '';

  constructor(
    private readonly host: ZoneHost,
    private readonly emit: (name: string, detail: unknown) => void,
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

  /** Offset in minutes, through the provider when one is set. */
  offsetAt(instant: number, zone: string): number {
    return providerOffset(instant, zone, this.host.timeZoneProvider, (error) =>
      this.emit('provider-error', { error: String(error), zone }),
    );
  }

  private tell(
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

  /** Commits a wall-clock time typed in the display zone under the gap and overlap policies. */
  pickWall(wall: number): Resolved | 'prompt' {
    const zone = this.displayZone();
    const clock = (w: number) => new Date(w).toISOString().slice(11, 16);
    if (
      this.host.overlapPolicy === 'prompt' &&
      wallToInstant(wall, zone, 'earlier') !==
        wallToInstant(wall, zone, 'later')
    ) {
      this.pending = wall;
      this.emit('overlap-prompt', { wall, choices: ['earlier', 'later'] });
      return 'prompt';
    }
    const overlap =
      this.host.overlapPolicy === 'prompt'
        ? 'earlier'
        : this.host.overlapPolicy;
    const result = resolveWall(wall, zone, {
      ...(this.host.gapPolicy ? { gap: this.host.gapPolicy } : {}),
      ...(overlap ? { overlap } : {}),
    });
    if (result.action === 'rejected') {
      this.emit('invalid-change', {
        reason: result.status === 'gap' ? 'nonexistent-time' : 'ambiguous-time',
        wall,
      });
      this.tell('rejected', { requested: clock(wall) });
      return result;
    }
    if (result.instant !== null)
      this.host.setZoneInstant(
        result.instant,
        result.action === 'later' ? 'later' : undefined,
      );
    if (result.action !== 'none') {
      this.emit('dst-resolved', {
        status: result.status,
        action: result.action,
        requested: wall,
        resolved: result.wall,
      });
      const key: ZoneMessageKey =
        result.status === 'gap'
          ? this.host.gapPolicy === 'backward'
            ? 'gapBackward'
            : 'gapForward'
          : result.action === 'later'
            ? 'overlapLater'
            : 'overlapEarlier';
      this.tell(key, {
        requested: clock(wall),
        time: clock(result.wall ?? wall),
      });
    }
    return result;
  }

  /** Answers the repeated-time prompt. */
  choose(which: 'earlier' | 'later'): Resolved | undefined {
    if (this.pending === null) return undefined;
    const wall = this.pending;
    this.pending = null;
    const instant = wallToInstant(wall, this.displayZone(), which);
    this.host.setZoneInstant(instant, which);
    this.emit('dst-resolved', {
      status: 'overlap',
      action: which,
      requested: wall,
      resolved: wall,
    });
    this.tell(which === 'later' ? 'overlapLater' : 'overlapEarlier', {
      requested: new Date(wall).toISOString().slice(11, 16),
      time: new Date(wall).toISOString().slice(11, 16),
    });
    return { instant, status: 'overlap', action: which, wall };
  }

  /** Applies a typed offset or zone to a parsed wall time and returns the display-zone wall. */
  convertTyped(text: string): {
    text: string;
    shift: ((wall: number) => number) | null;
  } {
    if (!this.host.allowZoneInInput) return { text, shift: null };
    const split = splitZoneSuffix(text, this.host.abbreviationMap);
    if (split.offset === null && split.zone === null)
      return { text: split.text, shift: null };
    const display = this.displayZone();
    return {
      text: split.text,
      shift: (wall) => {
        const instant =
          split.offset !== null
            ? wall - split.offset * 60_000
            : wallToInstant(wall, split.zone ?? display);
        return instantToWall(instant, display);
      },
    };
  }

  /** The offset label and the optional zone selector. */
  render(): TemplateResult | typeof nothing {
    const host = this.host;
    if (!host.showOffsetLabel && !host.showZoneSelector) return nothing;
    const instant = host.zoneInstant() ?? 0;
    const zone = this.displayZone();
    const label = host.showOffsetLabel
      ? html`<span part="offset-label" data-zone=${zone}
          >${formatOffset(
            this.offsetAt(instant, zone),
            host.offsetLabelFormat ?? 'short',
            host.offsetLabelRounding ?? 'round',
          )}</span
        >`
      : nothing;
    const groups = new Map<string, ZoneOption[]>();
    if (host.showZoneSelector)
      for (const o of this.options()) {
        const list = groups.get(o.group) ?? [];
        list.push(o);
        groups.set(o.group, list);
      }
    const option = (o: ZoneOption) =>
      html`<option value=${o.id} ?selected=${o.id === zone}>
        ${o.label}
      </option>`;
    const selector = host.showZoneSelector
      ? html`${
            host.zoneSearch
              ? html`<input
                  part="zone-search"
                  type="search"
                  aria-label="Search time zones"
                  @input=${(e: Event) => {
                    this.query = (e.target as HTMLInputElement).value;
                    host.requestUpdate();
                  }}
                />`
              : nothing
          }
          <select
            part="zone-select"
            aria-label="Time zone"
            @change=${(e: Event) =>
              this.select((e.target as HTMLSelectElement).value)}
          >
            ${[...groups].map(([group, list]) =>
              group === ''
                ? list.map(option)
                : html`<optgroup label=${group}>${list.map(option)}</optgroup>`,
            )}
          </select>`
      : nothing;
    return html`<div part="zone-extras">${label}${selector}</div>`;
  }
}
