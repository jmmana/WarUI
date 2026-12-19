import type { TemplateResult } from 'lit';
import type { WarSignaturePadStroke } from './signature-model.js';
import type { WarSignaturePadPoint } from './signature-model.js';
import { nothing } from 'lit';
import type { WarSignaturePadInk } from './signature-model.js';
import type { WarElement } from '../../base/war-element.js';
import type { WarSignaturePad } from './war-signature-pad.js';

/** Every private member the chain classes of the signature-pad share. */
export interface SignaturePadHostInternals {
  strokes: WarSignaturePadStroke[];
  done: WarSignaturePadStroke[][];
  undone: WarSignaturePadStroke[][];
  loaded: string;
  uploaded: string;
  confirming: boolean;
  replaying: number | null;
  started: number;
  commit: (next: WarSignaturePadStroke[], history?: boolean) => void;
  current: WarSignaturePadStroke | null;
  pointer: number | null;
  requestClear: () => void;
  locked: boolean;
  type_: (name: string) => void;
  handoffAbort: AbortController | undefined;
  lastPenTap: { x: number; y: number; at: number; } | null;
  stylusAct: (action: "erase" | "undo" | "redo" | "clear", [x, y]: WarSignaturePadPoint) => void;
  at: (event: PointerEvent) => WarSignaturePadPoint;
  begin: (point: WarSignaturePadPoint) => void;
  erase: (x: number, y: number) => void;
  finish: () => void;
  cursor: { x: number; y: number; down: boolean; } | null;
  readonly internals: ElementInternals;
  formDisabled: boolean;
  toolButton: (name: string) => TemplateResult<1> | typeof nothing;
  upload: (event: Event) => void;
  readonly down: (event: PointerEvent) => void;
  readonly move: (event: PointerEvent) => void;
  readonly up: (event: PointerEvent) => void;
  readonly key: (event: KeyboardEvent) => void;
  ruled: () => typeof nothing | TemplateResult<2>;
  visibleStrokes: () => WarSignaturePadStroke[];
  ink: WarSignaturePadInk;
  hintDismissed: boolean;
  renderAssisted: () => TemplateResult<1> | typeof nothing;
  renderToolbar: () => TemplateResult<1> | typeof nothing;
  renderSurface: () => TemplateResult<1>;
  renderHint: () => TemplateResult<1> | typeof nothing;
  renderConsent: () => TemplateResult<1> | typeof nothing;
  renderReview: () => TemplateResult<1> | typeof nothing;
  renderSigned: () => TemplateResult<1> | typeof nothing;
  renderStylusHint: () => TemplateResult<1> | typeof nothing;
  renderDiagnostics: () => TemplateResult<1> | typeof nothing;
}

/** The element with its private members visible to the base classes. */
export type SignaturePadHost = Pick<WarSignaturePad, keyof WarSignaturePad> & SignaturePadHostInternals;

/** Returns the element typed with its private members, for the base classes only. */
export function getSignaturePadHost(element: WarElement): SignaturePadHost {
  return element as unknown as SignaturePadHost;
}
