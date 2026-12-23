import type { WarSignaturePadStroke } from './signature-model.js';
import { WarKitElement } from '../../base/war-kit-element.js';

/** Private state shared by every part of the signature pad. */
export abstract class SignaturePadBaseState extends WarKitElement {
  private readonly internals = this.attachInternals?.();


  private strokes: WarSignaturePadStroke[] = [];

  private current: WarSignaturePadStroke | null = null;

  private undone: WarSignaturePadStroke[][] = [];

  private done: WarSignaturePadStroke[][] = [];

  private pointer: number | null = null;

  private lastPenTap: { x: number; y: number; at: number } | null = null;

  private handoffAbort: AbortController | undefined;

  private started = 0;

  private replaying: number | null = null;

  private loaded = '';
}
