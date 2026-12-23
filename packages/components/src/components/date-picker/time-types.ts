/** What `war-date-picker` picks. */
export type WarDatePickerMode = 'date' | 'time' | 'datetime';
/** 0 to 11, 1 to 12, 0 to 23 or 1 to 24. */
export type WarHourCycle = 'h11' | 'h12' | 'h23' | 'h24';
export type WarNowRounding = 'none' | 'nearest' | 'floor' | 'ceil';
export type WarTimeRetention = 'keep' | 'reset' | 'clamp' | 'clear';
/** A range of the day that cannot be chosen, `HH:mm`; `to` is not included. */
export interface WarDisabledTime {
  from: string;
  to: string;
}
