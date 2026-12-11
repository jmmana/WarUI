/** Payload of a value event. */
export interface WarDateTimePickerValueDetail {
  value: unknown;
  previousValue: unknown;
  source: string;
}

/** Event name to event type, so listeners infer `event.detail`. */
export interface WarDateTimePickerEventMap {
  'war-value-input': CustomEvent<WarDateTimePickerValueDetail>;
  'war-value-change': CustomEvent<WarDateTimePickerValueDetail>;
  'war-invalid': CustomEvent<{ text?: string; reason: string }>;
  'war-range-violation': CustomEvent<{
    attempted: unknown;
    bound: string;
    limit: unknown;
    policy: string;
  }>;
  'war-dates-change': CustomEvent<{
    value: string[];
    added: string[];
    removed: string[];
    source: string;
  }>;
  'war-max-selections-reached': CustomEvent<{ max: number; day: string }>;
  'war-placement-change': CustomEvent<{ placement: string }>;
  'war-visible-range-change': CustomEvent<{ start: string; end: string }>;
  'war-view-change': CustomEvent<{ view: string }>;
  'war-endpoint-change': CustomEvent<{ endpoint: 'start' | 'end' }>;
  'war-range-change': CustomEvent<{
    start: string;
    end: string;
    minutes: number | undefined;
  }>;
}
