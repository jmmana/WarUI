import type { Item, WarStepperCause, WarStepperVariant } from './stepper-types.js';
import type { WarStepperStep, WarStepperResult, WarStepperContext, WarStepperGuard, WarStepperSnapshot, WarStepperStorage, WarStepperTemplate, WarStepperStatus, WarStepperRouter } from './stepper-model.js';
import { type TemplateResult, nothing } from 'lit';
import type { WarStepper } from './war-stepper.js';

/** Private members of WarStepper that the split behavior classes reach through the host view. */
export interface StepperInternals {
  items: Item[];
  readonly patches: Map<string, Partial<WarStepperStep>>;
  data: Record<string, unknown>;
  busy: boolean;
  readonly results: Map<string, WarStepperResult>;
  done: boolean;
  readonly completedIds: Set<string>;
  readonly skippedIds: Set<string>;
  indexOf: (target: string | number) => number;
  panelElement: (id: string) => HTMLElement | null;
  context: (index: number) => WarStepperContext;
  name: (index: number) => string;
  current: Item | undefined;
  readonly acknowledged: Set<string>;
  interactionVersion: number;
  token: number;
  guard: (guard: WarStepperGuard | undefined, index: number, to: number) => Promise<string | boolean>;
  trail: string[];
  moving: "forward" | "back";
  applied: string;
  readonly visitedIds: Set<string>;
  writeUrl: (mode: "push" | "replace") => void;
  persist: () => Promise<void>;
  readonly area: WarStepperStorage | null;
  arrive: (next: Item, detail: Record<string, unknown>, cause: WarStepperCause) => void;
  stay: () => false;
  readonly dirtyIds: Set<string>;
  ready: boolean;
  offered: WarStepperSnapshot | null;
  restoring: boolean;
  readonly hydratedRegions: Set<string>;
  hydrationDone: boolean;
  readonly failedTemplates: Set<WarStepperTemplate>;
  readonly panels: Map<string, Node>;
  swipeFrom: { x: number; id: number; } | null;
  templateValue: (template: WarStepperTemplate | null | undefined, index: number) => string | Node | undefined;
  domId: (id: string, part: string) => string;
  statusText: (status: WarStepperStatus) => string;
  scrolled: number;
  onKey: (event: KeyboardEvent) => void;
  panel: (index: number) => TemplateResult;
  onInput: (event: Event) => void;
  routed: (() => void) | undefined;
  collect: () => void;
  serverApplied: boolean;
  keep: boolean;
  hydrateAll: () => void;
  restoreSaved: () => Promise<void>;
  readUrl: () => void;
  route: WarStepperRouter | null;
  fillFields: () => void;
  placePanels: () => void;
  lastStatuses: string;
  warned: boolean;
  reducedMotion: boolean;
  mobile: (variant: WarStepperVariant) => TemplateResult;
  renderStepper: () => TemplateResult;
  renderNoJsFallback: () => unknown;
  handleFirstUpdate: () => void;
  syncStatusState: () => void;
  emitAuditProblems: () => void;
  list: () => TemplateResult;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  feedback: () => TemplateResult | typeof nothing;
  actionBar: () => unknown;
}

/** The public surface of WarStepper plus its private members. */
export type StepperHost = Pick<WarStepper, keyof WarStepper> & StepperInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getStepperHost(element: unknown): StepperHost {
  return element as StepperHost;
}
