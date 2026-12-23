import { WarElement } from '../../base/war-element.js';

/** Private state shared by every part of the gauge. */
export abstract class GaugeBaseState extends WarElement {
  private internals: ElementInternals | undefined;

  private frame = 0;

  private velocity = 0;

  private peakTimer: ReturnType<typeof setTimeout> | undefined;

  private announceTimer: ReturnType<typeof setTimeout> | undefined;

  private lastAnnounced = 0;

  private lastPush = 0;

  private rangeIndex: number | undefined;

  private lastValue: number | null = null;

  private lastLocale = '';

  private dragStart: number | null | undefined;

  private offscreen = false;

  private themed: string[] = [];

  private presetKeys = '';

  private group = '';
}
