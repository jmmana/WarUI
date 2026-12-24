export type WarClockFace = 'digital' | 'analog';
export type WarClockSize = 'sm' | 'md' | 'lg';
export type WarClockNumerals = 'arabic' | 'roman' | 'quarters' | 'none';
export type WarClockTicks = 'all' | 'hours' | 'none';
export type WarClockSecondHand = 'step' | 'smooth';
export type WarClockZoneDisplay = 'none' | 'name' | 'offset';
export type WarClockHourCycle = 'h12' | 'h23';

/** One clock of a board: an IANA zone and, optionally, its caption. */
export interface WarClockZone {
  timeZone: string;
  label?: string;
}

/** Detail of `war-tick`. */
export interface WarClockTickDetail {
  time: Date;
}
