import { WarStepperBaseStepProperties } from './stepper-base-step-properties.js';
import type { WarStepperTemplate, WarStepperResult, WarStepperStep, WarStepperSnapshot } from './stepper-model.js';
import type { Item } from './stepper-types.js';

/** Private state shared by every part of the stepper. */
export abstract class WarStepperBaseState extends WarStepperBaseStepProperties {
  private readonly hydratedRegions = new Set<string>();
  private hydrationDone = false;
  private interactionVersion = 0;
  private restoring = false;
  private readonly failedTemplates = new Set<WarStepperTemplate>();
  private serverApplied = false;
  private items: Item[] = [];
  private readonly completedIds = new Set<string>();
  private readonly skippedIds = new Set<string>();
  private readonly visitedIds = new Set<string>();
  private readonly dirtyIds = new Set<string>();
  private readonly results = new Map<string, WarStepperResult>();
  private readonly patches = new Map<string, Partial<WarStepperStep>>();
  private readonly acknowledged = new Set<string>();
  private readonly panels = new Map<string, Node>();
  private data: Record<string, unknown> = {};
  private trail: string[] = [];
  private token = 0;
  private busy = false;
  private done = false;
  private moving: 'forward' | 'back' = 'forward';
  private ready = false;
  private offered: WarStepperSnapshot | null = null;
  private swipeFrom: { x: number; id: number } | null = null;
  private applied = '';
  private warned = false;
  private lastStatuses = '';
  private routed: (() => void) | undefined;
  private scrolled = 0;
}
