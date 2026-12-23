import type { WarResizableBoxSize } from './resizable-box-types.js';
import type { Source } from './resizable-box-types.js';
import { WarKitElement } from '../../base/war-kit-element.js';
import type { WarResizableBoxHandle } from './resizable-box-model.js';

/** Private state shared by every part of the resizable box. */
export abstract class ResizableBoxBaseState extends WarKitElement {
  /** Size set by the user, in pixels; null while the properties rule. */
  private chosen: WarResizableBoxSize | null = null;

  private shift = { x: 0, y: 0 };

  private resizing = false;

  private initial: { width: string; height: string } | null = null;

  private drag: {
    handle: WarResizableBoxHandle;
    startX: number;
    startY: number;
    from: WarResizableBoxSize;
    shift: { x: number; y: number };
    pointerId: number;
    source: Source;
  } | null = null;

  private sizes: ResizeObserver | undefined;

  private polled = 0;

  private announceTimer = 0;

  private restored = false;


  /** Properties the page set itself; the provider never overrides them. */
  private readonly explicit = new Set<string>();

  private constructed = false;

  private applyingProvider = false;
}
