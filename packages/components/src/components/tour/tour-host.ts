import type { Memory } from './tour-memory.js';
import type { WarTourDefinition, WarTourRule, WarTourTarget, WarTourBox, WarTourStep, WarTourPlacement } from './tour-model.js';
import type { WarTourCause } from './tour-types.js';
import type { TemplateResult } from 'lit';
import type { WarTour } from './war-tour.js';

/** Private members of WarTour that the split behavior classes reach through the host view. */
export interface TourInternals {
  memory: Memory | null;
  card: HTMLElement | null;
  direction: 'ltr' | 'rtl';
  fail: (error: unknown) => void;
  isolate: (text: string) => TemplateResult | string;
  later: (key: string, run: () => void, ms: number) => void;
  send: (name: string, detail: unknown, cancelable?: boolean) => boolean;
  registry: Record<string, WarTourDefinition>;
  saved: Memory;
  shown: number;
  fired: Record<string, number>;
  paused: boolean;
  definition: WarTourDefinition;
  allowed: (rule: WarTourRule | undefined) => string;
  opener: Element | null;
  active: boolean;
  prompt: "remind" | "discovery" | null;
  panel: "launcher" | "news" | null;
  celebration: string;
  asking: boolean;
  trail: number[];
  visited: Set<number>;
  answers: Record<string, string | boolean>;
  save: () => void;
  show: (index: number, cause: WarTourCause) => Promise<void>;
  queue: string[];
  busy: () => string;
  waiting: boolean;
  exists: (selector: string) => boolean;
  run: number;
  resolve: (target: WarTourTarget | undefined) => Element | null;
  fill: (text?: string) => string;
  counter: string;
  syncFollow: () => void;
  held: boolean;
  detach: (() => void)[];
  hint: string;
  confirming: boolean;
  boxes: WarTourBox[];
  answersValid: () => boolean;
  satisfied: (step: WarTourStep) => boolean;
  clearStep: () => void;
  drain: () => void;
  used: Set<string>;
  side: WarTourPlacement;
  onKey: (event: KeyboardEvent) => void;
  hold: (value: boolean) => void;
  touchX: number | null;
  requestClose: (cause: WarTourCause) => void;
  onDocumentKey: (event: KeyboardEvent) => void;
  onMove: () => void;
  armDiscovery: () => void;
  reportedOpen: boolean;
  renderCard: (step: WarTourStep) => TemplateResult;
  reduced: boolean;
  onOverlay: () => void;
}

/** The public surface of WarTour plus its private members. */
export type TourHost = Pick<WarTour, keyof WarTour> & TourInternals;

/** Returns the host view of an element, exposing the private members to the split classes. */
export function getTourHost(element: unknown): TourHost {
  return element as TourHost;
}
