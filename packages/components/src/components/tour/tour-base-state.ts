import { WarTourBaseCoreProperties } from './tour-base-core-properties.js';
import type { Memory } from './tour-memory.js';
import type { WarTourDefinition, WarTourBox, WarTourPlacement } from './tour-model.js';

/** Private state shared by every part of the tour. */
export abstract class WarTourBaseState extends WarTourBaseCoreProperties {
  private memory: Memory | null = null;
  private registry: Record<string, WarTourDefinition> = {};
  private paused = false;
  private waiting = false;
  private confirming = false;
  private held = false;
  private hint = '';
  private celebration = '';
  private asking = false;
  private panel: 'launcher' | 'news' | null = null;
  private prompt: 'remind' | 'discovery' | null = null;
  private trail: number[] = [];
  private visited = new Set<number>();
  private answers: Record<string, string | boolean> = {};
  private queue: string[] = [];
  private shown = 0;
  private fired: Record<string, number> = {};
  private used = new Set<string>();
  private run = 0;
  private opener: Element | null = null;
  private detach: (() => void)[] = [];
  private boxes: WarTourBox[] = [];
  private touchX: number | null = null;
  private side: WarTourPlacement = 'bottom';
  /** A tour is running, so `open` turned off from outside must end it. */
  private active = false;
  private reportedOpen = false;
}
