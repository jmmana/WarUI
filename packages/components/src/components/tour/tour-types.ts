import { type TemplateResult } from 'lit';
import { type WarTourStep } from './tour-model.js';

export type WarTourCause =
  | 'api'
  | 'button'
  | 'keyboard'
  | 'overlay'
  | 'auto'
  | 'url'
  | 'trigger'
  | 'action'
  | 'timer'
  | 'swipe';

export interface WarTourState {
  open: boolean;
  paused: boolean;
  tour: string;
  index: number;
  step: string;
  count: number;
  completed: string[];
}

export interface WarTourTask {
  id: string;
  label: string;
  tour?: string;
  href?: string;
  done?: boolean;
}

export interface WarTourAnnouncement {
  id: string;
  title: string;
  text?: string;
  date?: string;
  tour?: string;
}

export interface WarTourDiscovery {
  feature: string;
  after: number;
  title: string;
  tour?: string;
}

export interface WarTourPath {
  id: string;
  label: string;
  tour: string;
  checklist?: readonly WarTourTask[];
}

export interface WarTourTrigger {
  event: string;
  tour: string;
  max?: number;
}

export type WarTourTemplate = (
  step: WarTourStep,
  index: number,
) => TemplateResult | string;
