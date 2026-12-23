import { DENSITIES, POSITIONS, SURFACES } from './alert-constants.js';

export type WarAlertDensity = (typeof DENSITIES)[number];

export type WarAlertAccentPosition = (typeof POSITIONS)[number];

export type WarAlertSurface = (typeof SURFACES)[number];

/** Detail types of the public events. */
export interface WarAlertEventMap {
  'war-dismiss': CustomEvent<{ severity: string }>;
  'war-close': CustomEvent<{ severity: string }>;
  'war-open-change': CustomEvent<{ open: boolean }>;
  'war-action': CustomEvent<{ actionId: string }>;
  'war-undo': CustomEvent<{ actionId: string }>;
  'war-form-submit': CustomEvent<{ values: { [name: string]: string } }>;
  'war-state-change': CustomEvent<{ from: string; to: string }>;
  'war-escalate': CustomEvent<{ severity: string }>;
  'war-resize': CustomEvent<{ width: number; height: number }>;
  'war-content-error': CustomEvent<{ error: unknown }>;
}
